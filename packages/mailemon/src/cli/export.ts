import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import type { ColorSchemeMode, Diagnostic } from "../core/types.js";
import { openTemplateFolder } from "./templates.js";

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

export const exportTemplates = async (
	options: ExportOptions,
): Promise<ExportedTemplate[]> => {
	const out = resolve(options.out);
	const folder = await openTemplateFolder(options.dir);
	try {
		const exported: ExportedTemplate[] = [];
		for (const template of await folder.list()) {
			const result = await folder.render(template, {
				plainText: options.plainText,
				minify: options.minify,
				colorScheme: options.colorScheme,
			});
			const base = join(out, template).replace(/\.svelte$/, "");
			await mkdir(dirname(base), { recursive: true });
			await writeFile(`${base}.${options.extension}`, result.html);
			if (result.text !== null) await writeFile(`${base}.txt`, result.text);
			exported.push({
				template,
				html: result.html,
				text: result.text,
				bytes: result.size.bytes,
				diagnostics: result.diagnostics,
			});
		}
		return exported;
	} finally {
		await folder.close();
	}
};
