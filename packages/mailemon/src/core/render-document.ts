import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";
import juice from "juice";

import {
	isScopeClass,
	lowerStylesheet,
	minifyStylesheet,
	scopeClassesIn,
} from "./css.ts";
import { removeHydrationMarkers } from "./markers.ts";
import { buildShell, DOCTYPE } from "./shell.ts";
import type {
	Diagnostic,
	EmailContent,
	RenderOptions,
	RenderResult,
} from "./types.ts";

const JUICE_OPTIONS = {
	removeStyleTags: true,
	preserveMediaQueries: true,
	preserveFontFaces: true,
	preserveKeyFrames: true,
	preservePseudos: true,
	preserveImportant: true,
	insertPreservedExtraCss: true,
	applyWidthAttributes: false,
	applyHeightAttributes: false,
	applyAttributesTableElements: false,
};

const encoder = new TextEncoder();

const lowerStyles = ($: CheerioAPI, diagnostics: Diagnostic[]): void => {
	const head = $("head");
	$("style").each((_, element) => {
		const style = $(element);
		const lowered = lowerStylesheet(style.text());
		diagnostics.push(...lowered.diagnostics);
		style.removeAttr("id");
		style.text(lowered.code);
		head.append(style);
	});
};

const collapseStyles = ($: CheerioAPI): string => {
	const code = $("style")
		.map((_, element) => $(element).text())
		.get()
		.join("");
	$("style").remove();
	if (code.trim() === "") return "";
	const minified = minifyStylesheet(code);
	$("head").append(`<style>${minified}</style>`);
	return minified;
};

const removeUnusedScopeClasses = ($: CheerioAPI, kept: Set<string>): void => {
	$("[class]").each((_, element) => {
		const node = $(element);
		const names = (node.attr("class") ?? "").split(/\s+/).filter(Boolean);
		const remaining = names.filter(
			(name) => !isScopeClass(name) || kept.has(name),
		);
		if (remaining.length === 0) node.removeAttr("class");
		else node.attr("class", remaining.join(" "));
	});
};

export const renderDocument = (
	content: EmailContent,
	options: RenderOptions = {},
): RenderResult => {
	const diagnostics: Diagnostic[] = [];
	const $ = cheerio.load(buildShell(content, options), {
		xml: { xmlMode: false, decodeEntities: false },
	});
	removeHydrationMarkers($);
	lowerStyles($, diagnostics);
	juice.juiceDocument($, JUICE_OPTIONS);
	const style = collapseStyles($);
	removeUnusedScopeClasses($, scopeClassesIn(style));
	const html = `${DOCTYPE}${$.html()}`;
	return {
		html,
		size: { bytes: encoder.encode(html).length, styleChars: style.length },
		diagnostics,
	};
};
