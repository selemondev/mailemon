import { mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { Component, ComponentProps } from "svelte";
import { createServer } from "vite";

import type { ColorSchemeMode, Diagnostic } from "../core/types.js";
import { render } from "../svelte/render.js";
import { mailemon } from "../vite/index.js";

export interface ExportOptions {
	dir: string;
	out: string;
	extension: string;
	plainText: boolean;
	minify: boolean;
	colorScheme: ColorSchemeMode;
}

export interface ExportedTemplate {
	template: string;
	html: string;
	text: string | null;
	bytes: number;
	diagnostics: readonly Diagnostic[];
}

type EmailComponent = Component<any>;

type TemplateProps = ComponentProps<EmailComponent>;

const escapeRegExp = (value: string): string =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const findTemplates = async (dir: string): Promise<string[]> => {
	const entries = await readdir(dir, { recursive: true, withFileTypes: true });
	return entries
		.filter((entry) => entry.isFile() && entry.name.endsWith(".svelte"))
		.map((entry) => join(entry.parentPath, entry.name))
		.filter((file) =>
			relative(dir, file)
				.split(sep)
				.every((segment) => !segment.startsWith("_")),
		)
		.sort();
};

export const exportTemplates = async (
	options: ExportOptions,
): Promise<ExportedTemplate[]> => {
	const dir = resolve(options.dir);
	const out = resolve(options.out);
	const templates = await findTemplates(dir);
	const server = await createServer({
		configFile: false,
		root: dir,
		logLevel: "silent",
		appType: "custom",
		server: { middlewareMode: true, hmr: false, watch: null },
		ssr: { external: ["svelte"], optimizeDeps: { noDiscovery: true } },
		plugins: [
			mailemon({ include: new RegExp(`^${escapeRegExp(dir)}`) }),
			svelte({
				configFile: false,
				compilerOptions: { dev: false, experimental: { async: true } },
			}),
		],
	});
	try {
		const exported: ExportedTemplate[] = [];
		for (const file of templates) {
			const loaded = await server.ssrLoadModule(file);
			const component: EmailComponent | undefined = loaded.default;
			const previewProps: TemplateProps | undefined = loaded.previewProps;
			if (component === undefined) {
				throw new Error(
					`${file} has no default export. Export the email component as default.`,
				);
			}
			const result = await render(component, {
				props: previewProps ?? {},
				plainText: options.plainText,
				minify: options.minify,
				colorScheme: options.colorScheme,
			});
			const base = join(out, relative(dir, file)).replace(/\.svelte$/, "");
			await mkdir(dirname(base), { recursive: true });
			await writeFile(`${base}.${options.extension}`, result.html);
			if (result.text !== null) await writeFile(`${base}.txt`, result.text);
			exported.push({
				template: relative(dir, file),
				html: result.html,
				text: result.text,
				bytes: result.size.bytes,
				diagnostics: result.diagnostics,
			});
		}
		return exported;
	} finally {
		await server.close();
	}
};
