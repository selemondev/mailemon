import { readdir } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { Component, ComponentProps } from "svelte";
import { createServer } from "vite";

import type { RenderOptions, RenderResult } from "../core/types.js";
import { render } from "../svelte/render.js";
import { mailemon } from "../vite/index.js";

type EmailComponent = Component<any>;

type TemplateProps = ComponentProps<EmailComponent>;

export interface TemplateFolder {
	dir: string;
	list: () => Promise<string[]>;
	render: (template: string, options: RenderOptions) => Promise<RenderResult>;
	close: () => Promise<void>;
}

const CHANGE_DELAY_MS = 20;

const escapeRegExp = (value: string): string =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

export const openTemplateFolder = async (
	folder: string,
	onChange?: (files: string[]) => void,
): Promise<TemplateFolder> => {
	const dir = resolve(folder);
	const server = await createServer({
		configFile: false,
		root: dir,
		logLevel: "silent",
		appType: "custom",
		server: {
			middlewareMode: true,
			hmr: false,
			watch: onChange === undefined ? null : {},
		},
		ssr: { external: ["svelte"], optimizeDeps: { noDiscovery: true } },
		plugins: [
			mailemon({ include: new RegExp(`^${escapeRegExp(dir)}`) }),
			svelte({
				configFile: false,
				compilerOptions: { dev: false, experimental: { async: true } },
			}),
		],
	});
	if (onChange !== undefined) {
		const changed = new Set<string>();
		let timer: ReturnType<typeof setTimeout> | undefined;
		server.watcher.on("all", (_event, file) => {
			server.moduleGraph.invalidateAll();
			changed.add(relative(dir, file).split(sep).join("/"));
			clearTimeout(timer);
			timer = setTimeout(() => {
				const files = [...changed];
				changed.clear();
				onChange(files);
			}, CHANGE_DELAY_MS);
		});
	}

	const renderTemplate = async (
		template: string,
		options: RenderOptions,
	): Promise<RenderResult> => {
		const file = join(dir, template);
		try {
			const loaded = await server.ssrLoadModule(file);
			const component: EmailComponent | undefined = loaded.default;
			const previewProps: TemplateProps | undefined = loaded.previewProps;
			if (component === undefined) {
				throw new Error(
					`${template} has no default export. Export the email component as default.`,
				);
			}
			return await render(component, {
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
		close: () => server.close(),
	};
};
