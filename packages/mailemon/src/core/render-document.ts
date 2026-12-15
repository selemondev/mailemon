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

interface PreparedStyles {
	inlined: string;
	keptFromInlined: string;
	preserved: string;
	dark: string;
	outlook: string;
	baseDiagnostics: Diagnostic[];
	variantDiagnostics: Diagnostic[];
}

const STYLE_CACHE_SIZE = 64;

const LOAD_OPTIONS = {
	xml: { xmlMode: false, decodeEntities: false, emptyAttrs: true },
};

const keptAfterInlining = (code: string): string => {
	if (code === "") return "";
	const $ = cheerio.load(`<style>${code}</style>`, LOAD_OPTIONS);
	juice.juiceDocument($, JUICE_OPTIONS);
	return $("style").text();
};

const styleCache = new Map<string, PreparedStyles>();

const prepareStyles = (code: string, mode: ColorSchemeMode): PreparedStyles => {
	const key = `${mode}\n${code}`;
	const cached = styleCache.get(key);
	if (cached !== undefined) return cached;
	const theme = applyTheme(code, mode);
	const baseDiagnostics = [...theme.diagnostics];
	const base = splitPreservedRules(lowered(theme.base, baseDiagnostics));
	const variantDiagnostics: Diagnostic[] = [];
	const prepared: PreparedStyles = {
		inlined: base.inlined,
		keptFromInlined: keptAfterInlining(base.inlined),
		preserved: base.preserved,
		dark: lowered(theme.dark, variantDiagnostics),
		outlook: lowered(theme.outlook, variantDiagnostics),
		baseDiagnostics,
		variantDiagnostics,
	};
	if (styleCache.size >= STYLE_CACHE_SIZE)
		styleCache.delete(styleCache.keys().next().value!);
	styleCache.set(key, prepared);
	return prepared;
};

export const renderDocument = (
	content: EmailContent,
	options: RenderOptions = {},
): RenderResult => {
	const mode = options.colorScheme ?? "designed";
	const diagnostics: Diagnostic[] = [];
	const $ = cheerio.load(buildShell(content, options), LOAD_OPTIONS);
	removeHydrationMarkers($);
	rewriteUrls($);

	const styles = prepareStyles(takeStyles($), mode);
	diagnostics.push(...styles.baseDiagnostics);
	juice.inlineDocument($, `${styles.inlined}\n`, JUICE_OPTIONS);
	if (styles.keptFromInlined !== "")
		$("head").append(`<style>${styles.keptFromInlined}</style>`);
	if (styles.preserved !== "")
		$("head").append(`<style>${styles.preserved}</style>`);
	normalizeAttributes($, diagnostics);

	diagnostics.push(...styles.variantDiagnostics);
	const darkRules = purgeStylesheet($, styles.dark);
	const blocks = [
		purgeStylesheet($, takeStyles($).trim()),
		darkRules === "" ? "" : `${ROOT_SCHEME}${darkRules}`,
		purgeStylesheet($, styles.outlook),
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
	const text = options.plainText === true ? plainTextOf($) : null;
	writeConditionalComments($);
	if (options.minify === true) minifyDocument($);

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
