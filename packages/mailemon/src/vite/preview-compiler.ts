import { fileURLToPath } from "node:url";

import type { Options } from "@sveltejs/vite-plugin-svelte";
import type { CompileResult } from "svelte/compiler";
import type { Environment, ResolvedConfig, Rollup } from "vite";

import { folderPattern, isEmailTemplate } from "./inject.js";

const COMPONENTS = folderPattern(
	fileURLToPath(new URL("../svelte/", import.meta.url)),
);

interface SvelteRequest {
	filename: string;
	ssr: boolean;
}

interface SveltePluginApi {
	compileSvelte: (
		request: SvelteRequest,
		code: string,
		options: Options,
		environment: Environment,
		sourcemap?: Rollup.SourceMap,
	) => Promise<{ compiled: CompileResult }>;
}

export const configurePreviewCompiler = (
	config: ResolvedConfig,
	include: RegExp,
): void => {
	const api: SveltePluginApi | undefined = config.plugins.find(
		(plugin) => plugin.name === "vite-plugin-svelte:config",
	)?.api;
	if (!api?.compileSvelte) return;
	const compile = api.compileSvelte;
	api.compileSvelte = (request, code, options, ...rest) => {
		if (
			!request.ssr ||
			!options.compilerOptions?.hmr ||
			(!isEmailTemplate(request.filename, include) &&
				!COMPONENTS.test(request.filename))
		) {
			return compile(request, code, options, ...rest);
		}
		// Svelte HMR adds a universal selector before dynamicCompileOptions runs.
		return compile(
			request,
			code,
			{
				...options,
				compilerOptions: { ...options.compilerOptions, hmr: false },
			},
			...rest,
		);
	};
};
