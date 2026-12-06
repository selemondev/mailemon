import type { CheerioAPI } from "cheerio";
import { isTag } from "domhandler";
import type { AnyNode, Element } from "domhandler";
import type { Declaration, Rule } from "lightningcss";

import type { ClientId, Diagnostic } from "../core/types.js";
import { listClients } from "./clients.js";
import {
	parseStyleAttribute,
	parseStylesheet,
	propertyName,
	ruleDeclarations,
} from "./css.js";
import { CANIEMAIL } from "./data/caniemail.js";
import {
	ANCHOR_LINK_FEATURE,
	AT_RULE_FEATURES,
	ATTRIBUTE_FEATURES,
	BASE64_IMAGE_FEATURE,
	BUTTON_FEATURES,
	CUSTOM_PROPERTY_FEATURE,
	DISPLAY_FEATURES,
	ELEMENT_FEATURES,
	IMAGE_FORMAT_FEATURES,
	INPUT_FEATURES,
	NESTING_FEATURE,
	PROPERTY_FEATURES,
	PSEUDO_FEATURES,
	VALUE_FEATURES,
} from "./features.js";
import type { FeatureSlug } from "./features.js";

const BY_PROPERTY = new Map<string, FeatureSlug>(PROPERTY_FEATURES);
const BY_DISPLAY = new Map<string, FeatureSlug>(DISPLAY_FEATURES);
const BY_AT_RULE = new Map<string, FeatureSlug>(AT_RULE_FEATURES);
const BY_ELEMENT = new Map<string, FeatureSlug>(ELEMENT_FEATURES);
const BY_INPUT_TYPE = new Map<string, FeatureSlug>(INPUT_FEATURES);
const BY_BUTTON_TYPE = new Map<string, FeatureSlug>(BUTTON_FEATURES);
const BY_IMAGE_FORMAT = new Map<string, FeatureSlug>(IMAGE_FORMAT_FEATURES);
const PSEUDO_PATTERNS = PSEUDO_FEATURES.map(
	([type, kind, slug]) => [`"type":"${type}","kind":"${kind}"`, slug] as const,
);

const STALE_AFTER_YEARS = 2;

const NOT_OUTLOOK_START = /^\[if\s+!mso\]/i;
const CONDITIONAL_END = /^<!\[endif\]$/i;
const DATA_IMAGE = /^data:image\/([\w.+-]+)/i;

/** Feature use, with whether classic Outlook for Windows renders at least one occurrence. */
type FeatureUse = Map<FeatureSlug, boolean>;

const record = (
	use: FeatureUse,
	slug: FeatureSlug,
	seenByClassicOutlook: boolean,
): void => {
	use.set(slug, (use.get(slug) ?? false) || seenByClassicOutlook);
};

const declarationFeatures = (declaration: Declaration): FeatureSlug[] => {
	const name = propertyName(declaration);
	const json = JSON.stringify(declaration);
	const found: FeatureSlug[] = VALUE_FEATURES.flatMap(([pattern, slug]) =>
		pattern.test(json) ? [slug] : [],
	);
	const byProperty = BY_PROPERTY.get(name);
	if (byProperty !== undefined) found.push(byProperty);
	if (declaration.property === "custom" && name.startsWith("--")) {
		found.push(CUSTOM_PROPERTY_FEATURE);
	}
	if (declaration.property === "display" && declaration.value.type === "pair") {
		const byDisplay = BY_DISPLAY.get(declaration.value.inside.type);
		if (byDisplay !== undefined) found.push(byDisplay);
	}
	return found;
};

const recordDeclarations = (
	use: FeatureUse,
	declarations: readonly Declaration[],
	seenByClassicOutlook: boolean,
): void => {
	for (const declaration of declarations) {
		for (const slug of declarationFeatures(declaration)) {
			record(use, slug, seenByClassicOutlook);
		}
	}
};

const recordRules = (
	use: FeatureUse,
	rules: readonly Rule[],
	seenByClassicOutlook: boolean,
): void => {
	for (const rule of rules) {
		const atRule = BY_AT_RULE.get(rule.type);
		if (atRule !== undefined) record(use, atRule, seenByClassicOutlook);
		if (rule.type === "style") {
			const selectors = JSON.stringify(rule.value.selectors);
			for (const [pattern, slug] of PSEUDO_PATTERNS) {
				if (selectors.includes(pattern)) {
					record(use, slug, seenByClassicOutlook);
				}
			}
			recordDeclarations(use, ruleDeclarations(rule), seenByClassicOutlook);
			const nested = rule.value.rules ?? [];
			if (nested.length > 0) {
				record(use, NESTING_FEATURE, seenByClassicOutlook);
				recordRules(use, nested, seenByClassicOutlook);
			}
		}
		if (rule.type === "media" || rule.type === "supports") {
			recordRules(use, rule.value.rules, seenByClassicOutlook);
		}
		if (rule.type === "keyframes") {
			for (const keyframe of rule.value.keyframes) {
				recordDeclarations(
					use,
					keyframe.declarations.declarations ?? [],
					seenByClassicOutlook,
				);
			}
		}
	}
};

const hiddenFromClassicOutlook = (
	nodes: readonly AnyNode[],
	hidden: Set<Element>,
	inherited: boolean,
): void => {
	let inside = inherited;
	for (const node of nodes) {
		if (node.type === "comment") {
			const data = node.data.trim();
			if (NOT_OUTLOOK_START.test(data)) inside = true;
			else if (CONDITIONAL_END.test(data)) inside = inherited;
			continue;
		}
		if (
			node.type !== "tag" &&
			node.type !== "style" &&
			node.type !== "script"
		) {
			continue;
		}
		if (inside) hidden.add(node);
		hiddenFromClassicOutlook(node.children, hidden, inside);
	}
};

const imageFeatures = (source: string): FeatureSlug[] => {
	const data = DATA_IMAGE.exec(source);
	if (data !== null) {
		const format = BY_IMAGE_FORMAT.get((data[1] ?? "").toLowerCase());
		return format === undefined
			? [BASE64_IMAGE_FEATURE]
			: [BASE64_IMAGE_FEATURE, format];
	}
	const path = source.split(/[?#]/)[0] ?? "";
	const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
	const format = path.includes(".")
		? BY_IMAGE_FORMAT.get(extension)
		: undefined;
	return format === undefined ? [] : [format];
};

const elementFeatures = (element: Element): FeatureSlug[] => {
	const found: FeatureSlug[] = [];
	const name = element.tagName.toLowerCase();
	const attributes = element.attribs;
	const byElement = BY_ELEMENT.get(name);
	if (byElement !== undefined) found.push(byElement);
	if (name === "input") {
		const input = BY_INPUT_TYPE.get(
			(attributes.type ?? "text").trim().toLowerCase(),
		);
		if (input !== undefined) found.push(input);
	}
	if (name === "button") {
		const button = BY_BUTTON_TYPE.get(
			(attributes.type ?? "submit").trim().toLowerCase(),
		);
		if (button !== undefined) found.push(button);
	}
	for (const [attribute, slug] of ATTRIBUTE_FEATURES) {
		if (attributes[attribute] !== undefined) found.push(slug);
	}
	const href = attributes.href?.trim() ?? "";
	if (name === "a" && href.startsWith("#") && href.length > 1) {
		found.push(ANCHOR_LINK_FEATURE);
	}
	if (name === "img" && attributes.src !== undefined) {
		found.push(...imageFeatures(attributes.src.trim()));
	}
	return found;
};

const collectFeatureUse = ($: CheerioAPI): FeatureUse => {
	const use: FeatureUse = new Map();
	const hidden = new Set<Element>();
	hiddenFromClassicOutlook($.root().contents().toArray(), hidden, false);
	for (const element of $("*").toArray().filter(isTag)) {
		const seenByClassicOutlook = !hidden.has(element);
		if (element.tagName === "style") {
			recordRules(
				use,
				parseStylesheet($(element).text()),
				seenByClassicOutlook,
			);
			continue;
		}
		for (const slug of elementFeatures(element)) {
			record(use, slug, seenByClassicOutlook);
		}
		const style = element.attribs.style;
		if (style !== undefined && style.trim() !== "") {
			recordDeclarations(use, parseStyleAttribute(style), seenByClassicOutlook);
		}
	}
	return use;
};

const isStale = (testedAt: string, now: number): boolean => {
	const tested = new Date(`${testedAt}T00:00:00Z`);
	tested.setUTCFullYear(tested.getUTCFullYear() + STALE_AFTER_YEARS);
	return tested.getTime() < now;
};

export const supportDiagnostics = ($: CheerioAPI): Diagnostic[] => {
	const now = Date.now();
	return [...collectFeatureUse($)].flatMap(([slug, seenByClassicOutlook]) => {
		const support = CANIEMAIL.features[slug];
		const clients: ClientId[] = support.unsupported.filter(
			(client) => seenByClassicOutlook || client !== "outlook-windows-classic",
		);
		if (clients.length === 0) return [];
		const tested = isStale(support.testedAt, now)
			? `caniemail last tested this on ${support.testedAt}, more than ${STALE_AFTER_YEARS} years ago, so support may have changed since`
			: `caniemail tested this on ${support.testedAt}`;
		return [
			{
				rule: `caniemail/${slug}`,
				severity: "warning",
				message: `${support.title} is not supported in ${listClients(clients)}. ${tested}: https://www.caniemail.com/features/${slug}/`,
				clients,
				testedAt: support.testedAt,
				source: null,
			},
		];
	});
};
