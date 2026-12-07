import { readFile, stat, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import type { ColorSchemeMode } from "../../core/types.js";
import type { TemplateFolder } from "../templates.js";
import type {
	ApiError,
	ChangeEvent,
	PreviewSettings,
	RenderedTemplate,
	TemplateSource,
} from "./api.js";

export interface PreviewHandlerOptions {
	folder: TemplateFolder;
	colorScheme: ColorSchemeMode;
	appDir?: string;
}

export interface PreviewHandler {
	handle: (request: IncomingMessage, response: ServerResponse) => Promise<void>;
	notify: (files: string[]) => void;
	close: () => void;
}

export const DEFAULT_APP_DIR = fileURLToPath(
	new URL("../../../dist/preview/", import.meta.url),
);

const MAX_BODY_BYTES = 65_536;

const API_ROUTES =
	"GET api/settings, GET api/render?template=, GET api/source?template=, PUT api/source?template=, GET api/events";

const CONTENT_TYPES = new Map<string, string>(
	Object.entries({
		".html": "text/html; charset=utf-8",
		".js": "text/javascript; charset=utf-8",
		".css": "text/css; charset=utf-8",
		".svg": "image/svg+xml",
		".png": "image/png",
		".ico": "image/x-icon",
		".woff2": "font/woff2",
		".json": "application/json",
	}),
);

class RequestError extends Error {
	constructor(
		readonly status: number,
		message: string,
	) {
		super(message);
	}
}

const sendJson = (
	response: ServerResponse,
	status: number,
	body: PreviewSettings | RenderedTemplate | TemplateSource | ApiError,
): void => {
	response.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store",
	});
	response.end(JSON.stringify(body));
};

const errorBody = (error: Error | string): ApiError => ({
	error:
		error instanceof Error
			? { message: error.message, stack: error.stack ?? null }
			: { message: error, stack: null },
});

const readBody = async (request: IncomingMessage): Promise<string> => {
	const decoder = new TextDecoder();
	let text = "";
	let size = 0;
	for await (const chunk of request) {
		const bytes: Uint8Array = chunk;
		size += bytes.byteLength;
		if (size > MAX_BODY_BYTES) {
			throw new RequestError(413, "The request body is too large.");
		}
		text += decoder.decode(bytes, { stream: true });
	}
	return text + decoder.decode();
};

export const createPreviewHandler = async (
	options: PreviewHandlerOptions,
): Promise<PreviewHandler> => {
	const { folder } = options;
	const appDir = resolve(options.appDir ?? DEFAULT_APP_DIR);
	const appVersion = String(
		(await stat(resolve(appDir, "index.html")).catch(() => null))?.mtimeMs ?? 0,
	);
	const listeners = new Set<ServerResponse>();
	const broadcast = (event: ChangeEvent): void => {
		const message = `event: change\ndata: ${JSON.stringify(event)}\n\n`;
		for (const listener of listeners) listener.write(message);
	};
	const findTemplate = async (template: string | null): Promise<string> => {
		if (template === null || template === "") {
			throw new RequestError(
				400,
				"Pass a template, as in ?template=welcome.svelte.",
			);
		}
		const templates = await folder.list();
		if (!templates.includes(template)) {
			throw new RequestError(
				404,
				`${template} is not a template in ${folder.dir}.`,
			);
		}
		return template;
	};

	const renderTemplate = async (
		template: string,
	): Promise<RenderedTemplate> => {
		const started = performance.now();
		const result = await folder.render(template, {
			colorScheme: options.colorScheme,
			plainText: true,
		});
		return {
			template,
			html: result.html,
			text: result.text ?? "",
			bytes: result.size.bytes,
			renderMs: Math.round(performance.now() - started),
		};
	};

	const serveApp = async (
		pathname: string,
		response: ServerResponse,
	): Promise<void> => {
		const extension = extname(pathname);
		const file =
			extension === ""
				? resolve(appDir, "index.html")
				: resolve(appDir, `.${pathname}`);
		if (!file.startsWith(appDir + sep)) {
			throw new RequestError(404, "Not found.");
		}
		let body: Uint8Array;
		try {
			body = await readFile(file);
		} catch {
			if (extension !== "") throw new RequestError(404, "Not found.");
			response.writeHead(503, { "content-type": "text/plain; charset=utf-8" });
			response.end(
				`The preview app is missing from ${appDir}. Build the mailemon package to create it.`,
			);
			return;
		}
		response.writeHead(200, {
			"content-type":
				CONTENT_TYPES.get(extname(file)) ?? "application/octet-stream",
			"cache-control": pathname.startsWith("/assets/")
				? "public, max-age=31536000, immutable"
				: "no-cache",
		});
		response.end(body);
	};

	const handle = async (
		request: IncomingMessage,
		response: ServerResponse,
	): Promise<void> => {
		const url = new URL(request.url ?? "/", "http://localhost");
		const route = `${request.method ?? "GET"} ${url.pathname}`;
		if (route === "GET /api/settings") {
			const settings: PreviewSettings = {
				dir: folder.dir,
				templates: await folder.list(),
				appVersion,
			};
			sendJson(response, 200, settings);
			return;
		}
		if (route === "GET /api/render") {
			const template = await findTemplate(url.searchParams.get("template"));
			try {
				sendJson(response, 200, await renderTemplate(template));
			} catch (error) {
				const { message, stack } = errorBody(
					error instanceof Error ? error : String(error),
				).error;
				const root = `${process.cwd()}${sep}`;
				const body: ApiError = {
					error: {
						message: message.replaceAll(root, ""),
						stack: stack?.replaceAll(root, "") ?? null,
					},
				};
				sendJson(response, 500, body);
			}
			return;
		}
		if (route === "GET /api/events") {
			response.writeHead(200, {
				"content-type": "text/event-stream",
				"cache-control": "no-store",
				connection: "keep-alive",
			});
			response.write("retry: 1000\n\n");
			listeners.add(response);
			request.on("close", () => listeners.delete(response));
			return;
		}
		if (route === "GET /api/source") {
			const template = await findTemplate(url.searchParams.get("template"));
			const source: TemplateSource = {
				template,
				source: await readFile(resolve(folder.dir, template), "utf8"),
			};
			sendJson(response, 200, source);
			return;
		}
		if (route === "PUT /api/source") {
			if (request.headers["x-mailemon-editor"] !== "1") {
				throw new RequestError(403, "Saving a template needs the preview app.");
			}
			const template = await findTemplate(url.searchParams.get("template"));
			const source = await readBody(request);
			await writeFile(resolve(folder.dir, template), source);
			sendJson(response, 200, { template, source });
			return;
		}
		if (url.pathname.startsWith("/api/")) {
			throw new RequestError(
				404,
				`${route} is not a preview API route. Routes: ${API_ROUTES}.`,
			);
		}
		if (request.method !== "GET" && request.method !== "HEAD") {
			throw new RequestError(405, "Only GET requests serve the preview app.");
		}
		await serveApp(url.pathname, response);
	};

	const handleSafely = async (
		request: IncomingMessage,
		response: ServerResponse,
	): Promise<void> => {
		try {
			await handle(request, response);
		} catch (error) {
			if (response.headersSent) {
				response.end();
				return;
			}
			if (error instanceof RequestError) {
				const body: ApiError = {
					error: { message: error.message, stack: null },
				};
				sendJson(response, error.status, body);
				return;
			}
			sendJson(
				response,
				500,
				errorBody(error instanceof Error ? error : String(error)),
			);
		}
	};

	return {
		handle: handleSafely,
		notify: (files) => broadcast({ files }),
		close: () => {
			for (const listener of listeners) listener.end();
			listeners.clear();
		},
	};
};
