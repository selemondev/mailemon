import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import type { ColorSchemeMode } from "../../core/types.js";
import { describeClients, diagnose } from "../check.js";
import { openTemplateFolder } from "../templates.js";
import type {
	ApiError,
	ChangeEvent,
	PreviewSettings,
	RenderedTemplate,
	SendRequest,
	SentTest,
} from "./api.js";
import { SendError } from "./send.js";
import type { Mailer } from "./send.js";

export interface PreviewServerOptions {
	dir: string;
	port: number;
	colorScheme: ColorSchemeMode;
	mailer: Mailer;
	appDir?: string;
}

export interface PreviewServer {
	url: string;
	close: () => Promise<void>;
}

const DEFAULT_APP_DIR = fileURLToPath(
	new URL("../../../dist/preview/", import.meta.url),
);

const PORT_ATTEMPTS = 20;
const MAX_BODY_BYTES = 65_536;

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
	body: PreviewSettings | RenderedTemplate | SentTest | ApiError,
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

const readSendRequest = async (
	request: IncomingMessage,
): Promise<SendRequest> => {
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
	const form = new URLSearchParams(text + decoder.decode());
	const template = form.get("template");
	const to = form.get("to");
	if (template === null || to === null) {
		throw new RequestError(
			400,
			"Send a form body with a template and a to address.",
		);
	}
	return { template, to };
};

const listenOnce = (server: Server, port: number): Promise<number | null> => {
	const {
		promise,
		resolve: settle,
		reject,
	} = Promise.withResolvers<number | null>();
	const onError = (error: NodeJS.ErrnoException): void => {
		server.off("listening", onListening);
		if (error.code === "EADDRINUSE") settle(null);
		else reject(error);
	};
	const onListening = (): void => {
		server.off("error", onError);
		const address = server.address();
		settle(address instanceof Object ? address.port : port);
	};
	server.once("error", onError);
	server.once("listening", onListening);
	server.listen(port, "localhost");
	return promise;
};

const listen = async (server: Server, port: number): Promise<number> => {
	for (let attempt = 0; attempt < PORT_ATTEMPTS; attempt += 1) {
		const bound = await listenOnce(server, port === 0 ? 0 : port + attempt);
		if (bound !== null) return bound;
	}
	throw new Error(
		`Ports ${port} to ${port + PORT_ATTEMPTS - 1} are in use. Pass --port with a free port.`,
	);
};

export const startPreviewServer = async (
	options: PreviewServerOptions,
): Promise<PreviewServer> => {
	const appDir = resolve(options.appDir ?? DEFAULT_APP_DIR);
	const listeners = new Set<ServerResponse>();
	const broadcast = (event: ChangeEvent): void => {
		const message = `event: change\ndata: ${JSON.stringify(event)}\n\n`;
		for (const listener of listeners) listener.write(message);
	};
	const folder = await openTemplateFolder(options.dir, (files) =>
		broadcast({ files }),
	);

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
			diagnostics: diagnose(result).map((diagnostic) => ({
				...diagnostic,
				affects: describeClients(diagnostic.clients),
			})),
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
				mail: options.mailer.kind,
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
		if (route === "POST /api/send") {
			const body = await readSendRequest(request);
			const template = await findTemplate(body.template);
			const rendered = await renderTemplate(template);
			sendJson(
				response,
				200,
				await options.mailer.send({
					template,
					to: body.to,
					html: rendered.html,
					text: rendered.text === "" ? null : rendered.text,
				}),
			);
			return;
		}
		if (url.pathname.startsWith("/api/")) {
			throw new RequestError(404, `${route} is not a preview API route.`);
		}
		if (request.method !== "GET" && request.method !== "HEAD") {
			throw new RequestError(405, "Only GET requests serve the preview app.");
		}
		await serveApp(url.pathname, response);
	};

	const server = createServer((request, response) => {
		void handleSafely(request, response);
	});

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
			if (error instanceof RequestError || error instanceof SendError) {
				const body: ApiError = {
					error: { message: error.message, stack: null },
				};
				sendJson(
					response,
					error instanceof RequestError ? error.status : 400,
					body,
				);
				return;
			}
			sendJson(
				response,
				500,
				errorBody(error instanceof Error ? error : String(error)),
			);
		}
	};

	try {
		const port = await listen(server, options.port);
		return {
			url: `http://localhost:${port}`,
			close: async () => {
				for (const listener of listeners) listener.end();
				listeners.clear();
				const closed = Promise.withResolvers<void>();
				server.close(() => closed.resolve());
				server.closeAllConnections();
				await closed.promise;
				await folder.close();
			},
		};
	} catch (error) {
		await folder.close();
		throw error;
	}
};
