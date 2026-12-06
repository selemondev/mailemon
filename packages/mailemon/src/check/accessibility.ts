import type { Cheerio, CheerioAPI } from "cheerio";
import type { Element } from "domhandler";

import type { Diagnostic } from "../core/types.js";

const INVISIBLE_CHARACTERS = /[\s\u00ad\u200b-\u200f\u2060\ufeff]|\u034f/g;
const DISPLAY_NONE = /(?:^|;)\s*display\s*:\s*none/i;

const REPORT_URL = "https://emailmarkup.org/en/reports/accessibility/2026/";

export const hasVisibleText = (text: string): boolean =>
	text.replace(INVISIBLE_CHARACTERS, "") !== "";

const accessibilityDiagnostic = (
	rule: string,
	severity: Diagnostic["severity"],
	message: string,
): Diagnostic => ({
	rule,
	severity,
	message,
	clients: [],
	testedAt: null,
	source: null,
});

const titleDiagnostics = ($: CheerioAPI): Diagnostic[] =>
	hasVisibleText($("title").first().text())
		? []
		: [
				accessibilityDiagnostic(
					"document-title",
					"error",
					"The email has no <title>. Screen readers and webmail tabs announce it when the email opens in its own view (WCAG 2.4.2).",
				),
			];

const headingDiagnostics = ($: CheerioAPI): Diagnostic[] => {
	const count = $("h1").length;
	if (count === 1) return [];
	return [
		accessibilityDiagnostic(
			"single-h1",
			"warning",
			count === 0
				? `The email has no <h1>. Screen reader users jump to the main heading to learn what the email is about (${REPORT_URL}).`
				: `The email has ${count} <h1> elements. Use one <h1> for the main message and <h2> to <h6> below it (${REPORT_URL}).`,
		),
	];
};

const accessibleName = ($: CheerioAPI, link: Cheerio<Element>): string => {
	const labelledBy = (link.attr("aria-labelledby") ?? "")
		.split(/\s+/)
		.flatMap((id) =>
			id === "" ? [] : [$(`[id="${id.replaceAll('"', '\\"')}"]`).text()],
		)
		.join(" ");
	const alternatives = link
		.find("img")
		.toArray()
		.map((image) => image.attribs.alt ?? "")
		.join(" ");
	return [link.attr("aria-label") ?? "", labelledBy, link.text(), alternatives]
		.join(" ")
		.trim();
};

const linkedImageDiagnostics = ($: CheerioAPI): Diagnostic[] => {
	const unnamed = $("a[href]")
		.toArray()
		.filter((element) => {
			const link = $(element);
			return (
				link.find("img").length > 0 && !hasVisibleText(accessibleName($, link))
			);
		}).length;
	if (unnamed === 0) return [];
	return [
		accessibilityDiagnostic(
			"linked-image-alt",
			"error",
			`${unnamed === 1 ? "1 link holds" : `${unnamed} links hold`} only images with no alt text, so screen readers read out the link address instead of where it goes (WCAG 2.4.4). Give each image alt text that names the destination.`,
		),
	];
};

const languageDiagnostics = ($: CheerioAPI): Diagnostic[] => {
	const missing = $("body")
		.children()
		.toArray()
		.filter(
			(element) =>
				!DISPLAY_NONE.test(element.attribs.style ?? "") &&
				(element.attribs.lang === undefined ||
					element.attribs.dir === undefined) &&
				hasVisibleText(
					$(element).clone().find("[lang][dir]").remove().end().text(),
				),
		).length;
	if (missing === 0) return [];
	return [
		accessibilityDiagnostic(
			"body-lang-dir",
			"warning",
			`${missing === 1 ? "1 child" : `${missing} children`} of <body> with text ${missing === 1 ? "has" : "have"} no lang or dir attribute. Many clients remove lang and dir from <html>, so screen readers guess the language and text can run the wrong way (${REPORT_URL}).`,
		),
	];
};

export const accessibilityDiagnostics = ($: CheerioAPI): Diagnostic[] => [
	...titleDiagnostics($),
	...headingDiagnostics($),
	...linkedImageDiagnostics($),
	...languageDiagnostics($),
];
