import type { CheerioAPI } from "cheerio";
import type { AnyNode, Element } from "domhandler";
import { decodeHTML } from "entities";
import { transform, transformStyleAttribute } from "lightningcss";
import type { Rule, Selector } from "lightningcss";

import { EMAIL_TARGETS } from "./css.js";
import { OUTLOOK_TAG } from "./outlook.js";
import { CODE_SOURCE, HTML_ONLY } from "./outputs.js";
import { printRules } from "./theme.js";
import type { ClientId, Diagnostic } from "./types.js";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const SAFELISTED_CLASS = /^(?:gmail|body|moz-text-html|ExternalClass|x_|ogs)/;

const SAFELISTED_CLASS_IN_CSS =
	/\.(?:gmail|body|moz-text-html|ExternalClass|x_|ogs)/;

const CLASS_IN_CSS = /\.(-?[_a-zA-Z][\w-]*)/g;

const EMPTY_MEDIA = /@media[^{}]*\{\s*\}/g;

const HTML_WHITESPACE = /[ \t\n\f\r]+/g;

const SHORT_HEX = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;

const BLOCK_TAGS = new Set([
	"address",
	"article",
	"blockquote",
	"div",
	"footer",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"header",
	"hr",
	"li",
	"ol",
	"p",
	"pre",
	"section",
	"table",
	"tr",
	"ul",
]);

const GMAIL_CLIENTS: ClientId[] = [
	"gmail-web",
	"gmail-ios",
	"gmail-android",
	"gmail-non-google-account",
];

export const GMAIL_CLIP_BYTES = 102_400;
export const SIZE_WARNING_BYTES = 51_200;
export const GMAIL_STYLE_LIMIT = 16_384;

const sizeDiagnostic = (
	rule: string,
	severity: Diagnostic["severity"],
	message: string,
): Diagnostic => ({
	rule,
	severity,
	message,
	clients: GMAIL_CLIENTS,
	testedAt: null,
	source: null,
});

export const normalizeAttributes = (
	$: CheerioAPI,
	diagnostics: Diagnostic[],
): void => {
	$("[bgcolor], [color]").each((_, element) => {
		for (const name of ["bgcolor", "color"]) {
			const value = element.attribs[name];
			if (value === undefined) continue;
			const match = SHORT_HEX.exec(value.trim());
			if (match === null) continue;
			element.attribs[name] =
				`#${match[1]}${match[1]}${match[2]}${match[2]}${match[3]}${match[3]}`;
		}
	});
	$("table").each((_, element) => {
		const attributes = element.attribs;
		attributes.role ??= "presentation";
		attributes.cellpadding ??= "0";
		attributes.cellspacing ??= "0";
		attributes.border ??= "0";
	});
	let missingAlt = 0;
	$("img:not([alt])").each((_, element) => {
		element.attribs.alt = "";
		missingAlt += 1;
	});
	if (missingAlt > 0) {
		diagnostics.push({
			rule: "image-alt",
			severity: "warning",
			message: `${missingAlt} images have no alt text, so mailemon wrote alt="". Screen readers skip them, and clients that block images show nothing in their place.`,
			clients: [],
			testedAt: null,
			source: null,
		});
	}
};

const documentNames = ($: CheerioAPI) => {
	const classes = new Set<string>();
	const ids = new Set<string>();
	$("[class]").each((_, element) => {
		for (const name of (element.attribs.class ?? "").split(/\s+/)) {
			if (name !== "") classes.add(name);
		}
	});
	$("[id]").each((_, element) => {
		if (element.attribs.id !== undefined) ids.add(element.attribs.id);
	});
	return { classes, ids };
};

const selectorMatchesDocument = (
	selector: Selector,
	classes: ReadonlySet<string>,
	ids: ReadonlySet<string>,
): boolean =>
	selector.every((component) => {
		if (component.type === "class") {
			return (
				classes.has(component.name) || SAFELISTED_CLASS.test(component.name)
			);
		}
		if (component.type === "id") return ids.has(component.name);
		return true;
	});

export const purgeStylesheet = ($: CheerioAPI, code: string): string => {
	if (code === "") return "";
	const { classes, ids } = documentNames($);
	return decoder
		.decode(
			transform({
				filename: "email.css",
				code: encoder.encode(code),
				minify: true,
				targets: EMAIL_TARGETS,
				visitor: {
					Rule: {
						style(rule) {
							const selectors = rule.value.selectors.filter((selector) =>
								selectorMatchesDocument(selector, classes, ids),
							);
							if (selectors.length === 0) return [];
							return { ...rule, value: { ...rule.value, selectors } };
						},
					},
				},
			}).code,
		)
		.replace(EMPTY_MEDIA, "")
		.replaceAll("}}", "} }");
};

export interface PreservedSplit {
	inlined: string;
	preserved: string;
}

const referencesClientHook = (selector: Selector): boolean =>
	selector.some(
		(component) =>
			component.type === "class" && SAFELISTED_CLASS.test(component.name),
	);

export const splitPreservedRules = (code: string): PreservedSplit => {
	if (!SAFELISTED_CLASS_IN_CSS.test(code)) {
		return { inlined: code, preserved: "" };
	}
	const preserved: Rule[] = [];
	const inlined = decoder.decode(
		transform({
			filename: "email.css",
			code: encoder.encode(code),
			minify: true,
			targets: EMAIL_TARGETS,
			visitor: {
				Rule: {
					style(rule) {
						if (!rule.value.selectors.some(referencesClientHook)) return rule;
						preserved.push(rule);
						return [];
					},
				},
			},
		}).code,
	);
	return { inlined, preserved: printRules(preserved) };
};

export const removeUnreferencedClasses = ($: CheerioAPI, css: string): void => {
	const referenced = new Set(
		Array.from(css.matchAll(CLASS_IN_CSS), (match) => match[1] ?? ""),
	);
	$("[class]").each((_, element) => {
		const remaining = (element.attribs.class ?? "")
			.split(/\s+/)
			.filter((name) => name !== "" && referenced.has(name));
		if (remaining.length === 0) delete element.attribs.class;
		else element.attribs.class = remaining.join(" ");
	});
};

const isPreformatted = (node: AnyNode): boolean => {
	let current: AnyNode | null = node.parent;
	while (current !== null) {
		if (current.type === "tag" && current.name === "pre") return true;
		current = current.parent;
	}
	return false;
};

export const minifyDocument = ($: CheerioAPI): void => {
	$("[style]").each((_, element) => {
		const style = element.attribs.style ?? "";
		if (style.trim() === "") {
			delete element.attribs.style;
			return;
		}
		element.attribs.style = decoder.decode(
			transformStyleAttribute({
				filename: "style",
				code: encoder.encode(style),
				minify: true,
				targets: EMAIL_TARGETS,
			}).code,
		);
	});
	$("body")
		.find("*")
		.addBack()
		.contents()
		.each((_, node) => {
			if (node.type !== "text" || isPreformatted(node)) return;
			const collapsed = node.data.replace(HTML_WHITESPACE, " ");
			const parent = node.parent;
			const betweenTags =
				collapsed === " " &&
				parent?.type === "tag" &&
				(BLOCK_TAGS.has(parent.name) ||
					["tbody", "thead", "tr", "td", "body"].includes(parent.name));
			if (betweenTags) $(node).remove();
			else node.data = collapsed;
		});
};

const SKIPPED_IN_TEXT = new Set([
	"head",
	"style",
	"script",
	"title",
	OUTLOOK_TAG,
]);

const listMarkerOf = (item: Element): string => {
	const list = item.parent;
	if (list?.type !== "tag" || list.name !== "ol") return "- ";
	const items = list.children.filter(
		(child): child is Element => child.type === "tag" && child.name === "li",
	);
	return `${items.indexOf(item) + 1}. `;
};

const flushProse = (parts: string[], blocks: string[]): void => {
	const text = decodeHTML(parts.join(""))
		.split("\n")
		.map((line) => line.replace(/ {2,}/g, " ").trim())
		.join("\n")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
	if (text !== "") blocks.push(text);
	parts.length = 0;
};

const textOf = (
	node: AnyNode,
	$: CheerioAPI,
	parts: string[],
	blocks: string[],
): void => {
	if (node.type === "text") {
		parts.push(node.data.replace(HTML_WHITESPACE, " "));
		return;
	}
	if (node.type !== "tag") return;
	const element: Element = node;
	if (SKIPPED_IN_TEXT.has(element.name)) return;
	if (element.attribs["data-skip-in-text"] !== undefined) return;
	if (element.attribs[HTML_ONLY] !== undefined) return;
	const source = element.attribs[CODE_SOURCE];
	if (element.name === "pre" && source !== undefined) {
		flushProse(parts, blocks);
		blocks.push(decodeHTML(source));
		return;
	}
	if (element.name === "br") {
		parts.push("\n");
		return;
	}
	const block = BLOCK_TAGS.has(element.name) || element.name === "td";
	if (block) parts.push("\n");
	if (element.name === "li") parts.push(listMarkerOf(element));
	for (const child of element.children) textOf(child, $, parts, blocks);
	if (element.name === "a") {
		const href = element.attribs.href ?? "";
		const label = $(element).text().trim();
		if (href.startsWith("http") && href !== label) parts.push(` (${href})`);
	}
	if (block) parts.push("\n");
};

export const plainTextOf = ($: CheerioAPI): string => {
	const parts: string[] = [];
	const blocks: string[] = [];
	for (const child of $("body").contents().toArray())
		textOf(child, $, parts, blocks);
	flushProse(parts, blocks);
	$(`pre[${CODE_SOURCE}]`).removeAttr(CODE_SOURCE);
	return blocks.join("\n\n");
};

export const sizeDiagnostics = (
	bytes: number,
	styleChars: number,
): Diagnostic[] => [
	...(bytes > GMAIL_CLIP_BYTES
		? [
				sizeDiagnostic(
					"gmail-clip",
					"error",
					`The email is ${bytes} bytes. Gmail clips messages over ${GMAIL_CLIP_BYTES} bytes behind a "View entire message" link, and that view keeps inline styles only.`,
				),
			]
		: bytes > SIZE_WARNING_BYTES
			? [
					sizeDiagnostic(
						"email-size",
						"warning",
						`The email is ${bytes} bytes. Gmail clips at ${GMAIL_CLIP_BYTES} bytes, and tracking links added when sending make it larger.`,
					),
				]
			: []),
	...(styleChars > GMAIL_STYLE_LIMIT
		? [
				sizeDiagnostic(
					"gmail-style-limit",
					"error",
					`The <style> blocks hold ${styleChars} characters. Gmail removes the block that crosses ${GMAIL_STYLE_LIMIT} characters and every block after it.`,
				),
			]
		: []),
];
