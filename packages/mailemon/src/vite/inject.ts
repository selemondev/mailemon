import { normalize } from "pathe";
import type { Plugin } from "vite";

const CSS_OPTION = /<svelte:options\b[^>]*\bcss\s*=/;
const OPTIONS_TAG = /<svelte:options\b/;

export const EMAILS_FOLDER = /[\\/]emails[\\/]/;

export const injectCssOption = (code: string): string => {
	if (CSS_OPTION.test(code)) return code;
	if (OPTIONS_TAG.test(code)) {
		return code.replace(OPTIONS_TAG, '<svelte:options css="injected"');
	}
	return `${code}\n<svelte:options css="injected" />\n`;
};

export const isEmailTemplate = (id: string, include = EMAILS_FOLDER): boolean =>
	SVELTE_FILE.test(id) && include.test(id);

const SVELTE_FILE = /\.svelte$/;

export const folderPattern = (dir: string): RegExp =>
	new RegExp(
		`^${normalize(dir)
			.replace(/\/+$/, "")
			.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/`,
	);

export const transformTemplate = (
	code: string,
	id: string,
	include: RegExp,
): { code: string; map: null } | null =>
	isEmailTemplate(id, include)
		? { code: injectCssOption(code), map: null }
		: null;

export const injectCss = (
	include: () => RegExp = () => EMAILS_FOLDER,
): Plugin => ({
	name: "mailemon:css",
	enforce: "pre",
	transform: {
		filter: { id: SVELTE_FILE },
		handler: (code, id) => transformTemplate(code, id, include()),
	},
});
