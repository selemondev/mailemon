import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";
import juice from "juice";

import {
	isScopeClass,
	lowerStylesheet,
	minifyStylesheet,
	scopeClassesIn,
} from "./css.js";
import { removeHydrationMarkers } from "./markers.js";
import { writeConditionalComments } from "./outlook.js";
import { buildShell, DOCTYPE } from "./shell.js";
import { applyTheme } from "./theme.js";
import type {
	ColorSchemeMode,
	Diagnostic,
	EmailContent,
	RenderOptions,
	RenderResult,
} from "./types.js";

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

type AppliedScheme = "light only" | "light dark";

const SCHEME_BY_MODE: Record<ColorSchemeMode, AppliedScheme> = {
	designed: "light only",
	"light-only": "light only",
	auto: "light dark",
};

const encoder = new TextEncoder();

const takeStyles = ($: CheerioAPI): string => {
	const code = $("style")
		.map((_, element) => $(element).text())
		.get()
		.join("\n");
	$("style").remove();
	return code;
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

const uniqueDiagnostics = (diagnostics: Diagnostic[]): Diagnostic[] => {
	const seen = new Set<string>();
	return diagnostics.filter((diagnostic) => {
		const key = `${diagnostic.rule}\n${diagnostic.message}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
};

const lowered = (code: string, diagnostics: Diagnostic[]): string => {
	if (code.trim() === "") return "";
	const result = lowerStylesheet(code);
	diagnostics.push(...result.diagnostics);
	return result.code;
};

export const renderDocument = (
	content: EmailContent,
	options: RenderOptions = {},
): RenderResult => {
	const mode = options.colorScheme ?? "designed";
	const diagnostics: Diagnostic[] = [];
	const $ = cheerio.load(buildShell(content, options), {
		xml: { xmlMode: false, decodeEntities: false },
	});
	removeHydrationMarkers($);

	const theme = applyTheme(takeStyles($), mode);
	diagnostics.push(...theme.diagnostics);
	const base = lowered(theme.base, diagnostics);
	if (base !== "") $("head").append(`<style>${base}</style>`);
	juice.juiceDocument($, JUICE_OPTIONS);
	const remainingBase = takeStyles($);

	const darkRules = lowered(theme.dark, diagnostics);
	const scheme: AppliedScheme =
		darkRules === "" ? "light only" : SCHEME_BY_MODE[mode];
	const blocks = [
		remainingBase.trim() === "" ? "" : minifyStylesheet(remainingBase),
		darkRules === ""
			? ""
			: `:root{color-scheme:light dark;supported-color-schemes:light dark}${minifyStylesheet(darkRules)}`,
		minifyStylesheet(lowered(theme.outlook, diagnostics)),
	].filter((block) => block !== "");

	const head = $("head");
	head
		.children("meta")
		.last()
		.after(
			`<meta name="color-scheme" content="${scheme}"><meta name="supported-color-schemes" content="${scheme}">`,
		);
	for (const block of blocks) head.append(`<style>${block}</style>`);
	removeUnusedScopeClasses($, scopeClassesIn(blocks.join("")));
	writeConditionalComments($);

	const html = `${DOCTYPE}${$.html()}`;
	return {
		html,
		size: {
			bytes: encoder.encode(html).length,
			styleChars: blocks.reduce((total, block) => total + block.length, 0),
		},
		diagnostics: uniqueDiagnostics(diagnostics),
	};
};
