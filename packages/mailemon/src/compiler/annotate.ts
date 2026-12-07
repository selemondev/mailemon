import { readFile } from "node:fs/promises";

import type { Plugin } from "vite";

import { analyzeTemplate } from "./analyze.js";

const DEFAULT_EXPORT = /export default (?:function )?([\w$]+)/;

const SVELTE_FILE = /\.svelte$/;

export const annotateComponent = (
	code: string,
	source: string,
	library = "mailemon",
): string => {
	const name = DEFAULT_EXPORT.exec(code)?.[1];
	if (name === undefined) return code;
	const holes = analyzeTemplate(source);
	if (holes === null) return code;
	return `${code}\nimport { registerTemplate as $$registerTemplate } from ${JSON.stringify(library)};\n$$registerTemplate(${name}, ${JSON.stringify(holes)});\n`;
};

export const compileTemplates = (include: () => RegExp): Plugin => ({
	name: "mailemon:compile",
	enforce: "post",
	transform: {
		filter: { id: SVELTE_FILE },
		async handler(code, id) {
			if (!include().test(id)) return null;
			return {
				code: annotateComponent(code, await readFile(id, "utf8")),
				map: null,
			};
		},
	},
});
