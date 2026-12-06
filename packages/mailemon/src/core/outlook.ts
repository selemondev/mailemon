import type { CheerioAPI } from "cheerio";

export const OUTLOOK_TAG = "mailemon-outlook";
export const NOT_OUTLOOK_TAG = "mailemon-not-outlook";

export const writeConditionalComments = ($: CheerioAPI): void => {
	$(OUTLOOK_TAG).each((_, element) => {
		const node = $(element);
		node.replaceWith(`<!--[if mso]>${node.html() ?? ""}<![endif]-->`);
	});
	$(NOT_OUTLOOK_TAG).each((_, element) => {
		const node = $(element);
		node.replaceWith(`<!--[if !mso]><!-->${node.html() ?? ""}<!--<![endif]-->`);
	});
};
