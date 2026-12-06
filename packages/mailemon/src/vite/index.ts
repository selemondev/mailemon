import type { Plugin } from "vite";

export interface MailemonPluginOptions {
	/** Svelte files whose path matches are compiled as email templates. Defaults to any `emails` folder. */
	include?: RegExp;
}

const CSS_OPTION = /<svelte:options\b[^>]*\bcss\s*=/;
const OPTIONS_TAG = /<svelte:options\b/;

export const injectCssOption = (code: string): string => {
	if (CSS_OPTION.test(code)) return code;
	if (OPTIONS_TAG.test(code)) {
		return code.replace(OPTIONS_TAG, '<svelte:options css="injected"');
	}
	return `${code}\n<svelte:options css="injected" />\n`;
};

const EMAILS_FOLDER = /[\\/]emails[\\/]/;

export const isEmailTemplate = (id: string, include = EMAILS_FOLDER): boolean =>
	id.endsWith(".svelte") && include.test(id);

export const mailemon = (options: MailemonPluginOptions = {}): Plugin => {
	const include = options.include ?? EMAILS_FOLDER;
	return {
		name: "mailemon",
		enforce: "pre",
		transform(code, id) {
			if (!isEmailTemplate(id, include)) return null;
			return { code: injectCssOption(code), map: null };
		},
	};
};
