import { readFile } from "node:fs/promises";

import type { Plugin } from "vite";

import { analyzeTemplate } from "./analyze.js";
import type { TemplatePlan } from "./analyze.js";

const DEFAULT_EXPORT = /export default (?:function )?([\w$]+)/;

const SVELTE_FILE = /\.svelte$/;

export interface AnnotatedComponent {
	code: string;
	dependencies: string[];
}

const conditionsFunction = (plan: TemplatePlan): string => {
	const defaults = Object.entries(plan.defaults)
		.map(
			([name, value]) =>
				`if ($$values[${JSON.stringify(name)}] === undefined) $$values[${JSON.stringify(name)}] = ${JSON.stringify(value)};`,
		)
		.join(" ");
	const conditions = plan.conditions
		.map(
			(condition) =>
				`(() => { try { return !!${condition}; } catch { return null; } })()`,
		)
		.join(", ");
	return `($$props) => { const $$values = { ...$$props }; ${defaults} return [${conditions}]; }`;
};

export const annotateComponent = (
	code: string,
	source: string,
	file: string,
	library = "mailemon",
): AnnotatedComponent => {
	const name = DEFAULT_EXPORT.exec(code)?.[1];
	const plan = name === undefined ? null : analyzeTemplate(source, file);
	if (name === undefined || plan === null) return { code, dependencies: [] };
	const definition = JSON.stringify({
		slots: plan.slots,
		defaults: plan.defaults,
	});
	return {
		code: `${code}\nimport { registerTemplate as $$registerTemplate } from ${JSON.stringify(library)};\n$$registerTemplate(${name}, ${definition}, ${conditionsFunction(plan)});\n`,
		dependencies: plan.dependencies,
	};
};

export const compileTemplates = (include: () => RegExp): Plugin => ({
	name: "mailemon:compile",
	enforce: "post",
	transform: {
		filter: { id: SVELTE_FILE },
		async handler(code, id) {
			if (!include().test(id)) return null;
			const annotated = annotateComponent(code, await readFile(id, "utf8"), id);
			for (const dependency of annotated.dependencies)
				this.addWatchFile(dependency);
			return { code: annotated.code, map: null };
		},
	},
});
