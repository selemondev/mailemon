import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";
import juice from "juice";

import { lowerStylesheet } from "./css.js";
import { removeHydrationMarkers } from "./markers.js";
import { writeConditionalComments } from "./outlook.js";
import { separateOutputs } from "./outputs.js";
import {
	minifyDocument,
	normalizeAttributes,
	plainTextOf,
	purgeStylesheet,
	removeUnreferencedClasses,
	sizeDiagnostics,
	splitPreservedRules,
} from "./post.js";
import { buildShell, DOCTYPE } from "./shell.js";
import { applyTheme } from "./theme.js";
import type {
	ColorSchemeMode,
	Diagnostic,
	EmailContent,
	RenderOptions,
	RenderResult,
} from "./types.js";
import { rewriteUrls } from "./urls.js";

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

const ROOT_SCHEME =
	":root{color-scheme:light dark;supported-color-schemes:light dark}";

const encoder = new TextEncoder();

const takeStyles = ($: CheerioAPI): string => {
	const code = $("style")
		.map((_, element) => $(element).text())
		.get()
		.join("\n");
	$("style").remove();
	return code;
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
		xml: { xmlMode: false, decodeEntities: false, emptyAttrs: true },
	});
	removeHydrationMarkers($);
	rewriteUrls($);

	const theme = applyTheme(takeStyles($), mode);
	diagnostics.push(...theme.diagnostics);
	const base = splitPreservedRules(lowered(theme.base, diagnostics));
	if (base.inlined !== "") $("head").append(`<style>${base.inlined}</style>`);
	if (base.preserved !== "")
		$("head").append(`<style data-embed>${base.preserved}</style>`);
	juice.juiceDocument($, JUICE_OPTIONS);
	normalizeAttributes($, diagnostics);

	const darkRules = purgeStylesheet($, lowered(theme.dark, diagnostics));
	const blocks = [
		purgeStylesheet($, takeStyles($).trim()),
		darkRules === "" ? "" : `${ROOT_SCHEME}${darkRules}`,
		purgeStylesheet($, lowered(theme.outlook, diagnostics)),
	].filter((block) => block !== "");
	const scheme: AppliedScheme =
		darkRules === "" ? "light only" : SCHEME_BY_MODE[mode];

	const head = $("head");
	head
		.children("meta")
		.last()
		.after(
			`<meta name="color-scheme" content="${scheme}"><meta name="supported-color-schemes" content="${scheme}">`,
		);
	for (const block of blocks) head.append(`<style>${block}</style>`);
	removeUnreferencedClasses($, blocks.join(""));
	writeConditionalComments($);
	if (options.minify === true) minifyDocument($);

	const text = options.plainText === true ? plainTextOf($) : null;
	separateOutputs($);
	const html = `${DOCTYPE}${$.html()}`;
	const bytes = encoder.encode(html).length;
	const styleChars = blocks.reduce((total, block) => total + block.length, 0);
	diagnostics.push(...sizeDiagnostics(bytes, styleChars));
	return {
		html,
		text,
		size: { bytes, styleChars },
		diagnostics: uniqueDiagnostics(diagnostics),
	};
};
