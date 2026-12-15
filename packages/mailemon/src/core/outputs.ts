import type { CheerioAPI } from "cheerio";

export const CODE_SOURCE = "data-mailemon-code-source";
export const TEXT_ONLY = "data-mailemon-text-only";
export const HTML_ONLY = "data-mailemon-html-only";

export const separateOutputs = ($: CheerioAPI): void => {
	$(`[${TEXT_ONLY}]`).remove();
	$(`[${HTML_ONLY}]`).each((_, element) => {
		$(element).replaceWith($(element).contents());
	});
};
