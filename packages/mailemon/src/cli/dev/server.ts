import { createServer } from "node:http";
import type { Server } from "node:http";

import type { ColorSchemeMode } from "../../core/types.js";
import { openTemplateFolder } from "../templates.js";
import { createPreviewHandler } from "./handler.js";

export interface PreviewServerOptions {
	dir: string;
	port: number;
	colorScheme: ColorSchemeMode;
	appDir?: string;
}

export interface PreviewServer {
	url: string;
	close: () => Promise<void>;
}

const PORT_ATTEMPTS = 20;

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
	const folder = await openTemplateFolder(options.dir, { watch: true });
	try {
		const ready = await createPreviewHandler({
			folder,
			colorScheme: options.colorScheme,
			appDir: options.appDir,
		});
		folder.watch(ready.notify);
		const server = createServer((request, response) => {
			void ready.handle(request, response);
		});
		const port = await listen(server, options.port);
		return {
			url: `http://localhost:${port}`,
			close: async () => {
				ready.close();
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
