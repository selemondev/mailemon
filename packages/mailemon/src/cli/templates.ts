import { readdir } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { Component, ComponentProps } from "svelte";
import type { CompileOptions } from "svelte/compiler";
import { createServer, normalizePath } from "vite";
import type { ViteDevServer } from "vite";

import { compileTemplates } from "../compiler/annotate.js";
import type { Diagnostic, RenderOptions, RenderResult } from "../core/types.js";
import type { render } from "../svelte/render.js";
import { folderPattern, injectCss } from "../vite/inject.js";

type EmailComponent = Component<any>;

type TemplateProps = ComponentProps<EmailComponent>;

export interface TemplateFolder {
	dir: string;
	list: () => Promise<string[]>;
	render: (template: string, options: RenderOptions) => Promise<RenderResult>;
	watch: (onChange: (files: string[]) => void) => () => void;
	close: () => Promise<void>;
}

export interface FolderOptions {
	watch?: boolean;
}

const CHANGE_DELAY_MS = 20;

const RENDER_MODULE = fileURLToPath(
	new URL(
		import.meta.url.endsWith(".ts")
			? "../svelte/render.ts"
			: "../svelte/render.js",
		import.meta.url,
	),
);

export const findTemplates = async (dir: string): Promise<string[]> => {
	const entries = await readdir(dir, { recursive: true, withFileTypes: true });
	return entries
		.filter((entry) => entry.isFile() && entry.name.endsWith(".svelte"))
		.map((entry) => relative(dir, join(entry.parentPath, entry.name)))
		.filter((file) =>
			file.split(sep).every((segment) => !segment.startsWith("_")),
		)
		.map((file) => file.split(sep).join("/"))
		.sort();
};

export const templateFolderOn = (
	server: ViteDevServer,
	folder: string,
	ownsServer = false,
): TemplateFolder => {
	const dir = resolve(folder);
	const stops = new Set<() => void>();

	const watch = (onChange: (files: string[]) => void): (() => void) => {
		const changed = new Set<string>();
		let timer: ReturnType<typeof setTimeout> | undefined;
		const listener = (_event: string, file: string): void => {
			if (!file.startsWith(dir + sep)) return;
			if (ownsServer) server.moduleGraph.invalidateAll();
			changed.add(relative(dir, file).split(sep).join("/"));
			clearTimeout(timer);
			timer = setTimeout(() => {
				const files = [...changed];
				changed.clear();
				onChange(files);
			}, CHANGE_DELAY_MS);
		};
		server.watcher.on("all", listener);
		const stop = (): void => {
			clearTimeout(timer);
			server.watcher.off("all", listener);
			stops.delete(stop);
		};
		stops.add(stop);
		return stop;
	};

	const renderTemplate = async (
		template: string,
		options: RenderOptions,
	): Promise<RenderResult> => {
		const file = join(dir, template);
		try {
			const loaded = await server.ssrLoadModule(file);
			const renderEmail: typeof render = (
				await server.ssrLoadModule(RENDER_MODULE)
			).render;
			const component: EmailComponent | undefined = loaded.default;
			const previewProps: TemplateProps | undefined = loaded.previewProps;
			if (component === undefined) {
				throw new Error(
					`${template} has no default export. Export the email component as default.`,
				);
			}
			return await renderEmail(component, {
				...options,
				props: previewProps ?? {},
			});
		} catch (error) {
			if (error instanceof Error) server.ssrFixStacktrace(error);
			throw error;
		}
	};

	return {
		dir,
		list: () => findTemplates(dir),
		render: renderTemplate,
		watch,
		close: async () => {
			for (const stop of stops) stop();
		},
	};
};

const selectorWarnings = (
	warnings: Map<string, Diagnostic[]>,
	dir: string,
	filename: string,
	code: string,
): Pick<CompileOptions, "warningFilter"> => {
	warnings.delete(filename);
	const diagnostics: Diagnostic[] = [];
	return {
		warningFilter(warning) {
			if (
				warning.code !== "css_unused_selector" ||
				!warning.start ||
				!warning.position
			)
				return true;
			const file = normalizePath(relative(dir, filename));
			const line = warning.start.line;
			const selector = code.slice(...warning.position);
			const hint = /^\.[\w-]+$/.test(selector)
				? ` For a class on a component, use :global(${selector}) or the style prop.`
				: "";
			diagnostics.push({
				rule: "css-unused-selector",
				severity: "warning",
				message: `${file}:${line} Svelte removed the unused selector "${selector}".${hint}`,
				source: { file, line },
				clients: [],
				testedAt: null,
			});
			warnings.set(filename, diagnostics);
			return false;
		},
	};
};

export const openTemplateFolder = async (
	folder: string,
	options: FolderOptions = {},
): Promise<TemplateFolder> => {
	const dir = resolve(folder);
	const include = folderPattern(dir);
	const warnings = new Map<string, Diagnostic[]>();
	const server = await createServer({
		configFile: false,
		root: dir,
		logLevel: "silent",
		appType: "custom",
		server: {
			middlewareMode: true,
			hmr: false,
			watch: options.watch === true ? {} : null,
		},
		ssr: { external: ["svelte"], optimizeDeps: { noDiscovery: true } },
		plugins: [
			injectCss(() => include),
			compileTemplates(),
			svelte({
				configFile: false,
				compilerOptions: { dev: false, experimental: { async: true } },
				dynamicCompileOptions({ filename, code }) {
					if (include.test(filename))
						return selectorWarnings(warnings, dir, filename, code);
				},
			}),
		],
	});
	const templates = templateFolderOn(server, dir, true);
	return {
		...templates,
		async render(template, options) {
			const result = await templates.render(template, options);
			if (warnings.size === 0) return result;
			const graph = server.environments.ssr.moduleGraph;
			const modules = new Set(
				graph.getModulesByFile(normalizePath(join(dir, template))),
			);
			const diagnostics = [...result.diagnostics];
			for (const mod of modules) {
				if (!mod.file || !include.test(mod.file)) continue;
				diagnostics.push(...(warnings.get(mod.file) ?? []));
				for (const dependency of mod.importedModules) modules.add(dependency);
			}
			return { ...result, diagnostics };
		},
		close: async () => {
			await templates.close();
			await server.close();
		},
	};
};
