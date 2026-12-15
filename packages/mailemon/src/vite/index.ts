import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";
import { styleText } from "node:util";

import type { Connect, Plugin, ViteDevServer } from "vite";

import { createPreviewHandler } from "../cli/dev/handler.js";
import { templateFolderOn } from "../cli/templates.js";
import { compileTemplates } from "../compiler/annotate.js";
import type { ColorSchemeMode } from "../core/types.js";
import { EMAILS_FOLDER, folderPattern, injectCss } from "./inject.js";
import { configurePreviewCompiler } from "./preview-compiler.js";

export { injectCssOption, isEmailTemplate } from "./inject.js";

export interface MailemonPluginOptions {
	/** Svelte files whose path matches are compiled as email templates. Defaults to any `emails` folder. */
	include?: RegExp;
	/** Folder with the email templates, relative to the Vite root. Defaults to the first of `src/lib/emails`, `src/emails` and `emails` that exists. */
	emails?: string;
	/** Serve the Mailemon preview at `/__mailemon/` while `vite dev` runs. Defaults to `true`. */
	preview?: boolean;
	/** Dark mode behaviour of the preview renders. Defaults to `designed`. */
	colorScheme?: ColorSchemeMode;
}

export const PREVIEW_PATH = "/__mailemon";

const EMAIL_FOLDERS = ["src/lib/emails", "src/emails", "emails"];

const findEmailsFolder = (
	root: string,
	emails: string | undefined,
): string | null => {
	if (emails !== undefined) return resolve(root, emails);
	const found = EMAIL_FOLDERS.map((folder) => resolve(root, folder)).find(
		(folder) => existsSync(folder),
	);
	return found ?? null;
};

const say = (server: ViteDevServer, message: string): void => {
	server.config.logger.info(
		`  ${styleText("green", "➜")}  ${styleText("bold", "Mailemon")}: ${message}`,
	);
};

const mountPreview = async (
	server: ViteDevServer,
	options: MailemonPluginOptions,
): Promise<() => Promise<void>> => {
	const root = server.config.root;
	const dir = findEmailsFolder(root, options.emails);
	if (dir === null || !existsSync(dir)) {
		const tried = options.emails ?? EMAIL_FOLDERS.join(", ");
		say(
			server,
			`no emails folder at ${tried}. Pass mailemon({ emails: "path/to/emails" }) to preview templates.`,
		);
		return async () => {};
	}
	const folder = templateFolderOn(server, dir);
	const ready = await createPreviewHandler({
		folder,
		colorScheme: options.colorScheme ?? "designed",
	});
	folder.watch(ready.notify);

	const middleware: Connect.NextHandleFunction = (request, response, next) => {
		const original = request.originalUrl ?? "";
		if (original === PREVIEW_PATH || original.startsWith(`${PREVIEW_PATH}?`)) {
			response.writeHead(308, {
				location: original.replace(PREVIEW_PATH, `${PREVIEW_PATH}/`),
			});
			response.end();
			return;
		}
		ready.handle(request, response).catch(next);
	};
	server.middlewares.use(PREVIEW_PATH, middleware);

	const printUrls = server.printUrls.bind(server);
	server.printUrls = () => {
		printUrls();
		const local = server.resolvedUrls?.local[0];
		const url =
			local === undefined
				? `${PREVIEW_PATH}/`
				: new URL(`${PREVIEW_PATH}/`, local).href;
		say(
			server,
			`${styleText("cyan", url)} ${styleText("dim", `(${relative(root, dir) || "."})`)}`,
		);
	};

	return async () => {
		ready.close();
		await folder.close();
	};
};

const previewPlugin = (options: MailemonPluginOptions): Plugin => {
	let dispose = async (): Promise<void> => {};
	return {
		name: "mailemon:preview",
		apply: "serve",
		async configureServer(server) {
			dispose = await mountPreview(server, options);
		},
		async closeServer() {
			await dispose();
		},
	};
};

export const mailemon = (options: MailemonPluginOptions = {}): Plugin[] => {
	let include = options.include ?? EMAILS_FOLDER;
	const css: Plugin = {
		...injectCss(() => include),
		configResolved(config) {
			if (options.include === undefined && options.emails !== undefined) {
				include = folderPattern(resolve(config.root, options.emails));
			}
			if (config.command === "serve" && options.preview !== false) {
				configurePreviewCompiler(config, include);
			}
		},
	};
	const compile = compileTemplates();
	return options.preview === false
		? [css, compile]
		: [css, compile, previewPlugin(options)];
};
