import { composeVisitors, transform } from "lightningcss";
import type {
	CustomAtRules,
	Selector,
	SelectorComponent,
	Visitor,
	Warning,
} from "lightningcss";

import type { Diagnostic } from "./types.ts";
import { CLIENT_IDS } from "./types.ts";

const EMAIL_TARGETS = { ie: 11 << 16, safari: 9 << 16, chrome: 50 << 16 };

const MODERN_COLOR =
	/"type":"(?:lab|lch|oklab|oklch|srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz-d50|xyz-d65|light-dark)"/;

const MODERN_COLOR_FUNCTION = /\b(?:lab|lch|oklab|oklch|color|light-dark)\(/i;

const MATCHES_ANY = /:(?:is|where)\(/i;

const PURE_COLOR =
	/#fff\b|#ffffff|\bwhite\b|#000\b|#000000|\bblack\b|rgba?\(\s*(?:255|0)\b/i;

const SCOPE_CLASS = /^svelte-[a-z0-9]+$/;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface StylesheetResult {
	code: string;
	diagnostics: Diagnostic[];
}

const isMatchesAny = (
	component: SelectorComponent,
): component is Extract<SelectorComponent, { kind: "is" | "where" }> =>
	component.type === "pseudo-class" &&
	(component.kind === "is" || component.kind === "where");

const isCompound = (selector: Selector): boolean =>
	selector.every((component) => component.type !== "combinator");

const expandMatchesAny = (selector: Selector): Selector[] | null => {
	const index = selector.findIndex(isMatchesAny);
	if (index === -1) return [selector];
	const component = selector[index];
	if (component === undefined || !isMatchesAny(component)) return [selector];
	if (!component.selectors.every(isCompound)) return null;
	const before = selector.slice(0, index);
	const after = selector.slice(index + 1);
	const expanded: Selector[] = [];
	for (const alternative of component.selectors) {
		const next = expandMatchesAny([...before, ...alternative, ...after]);
		if (next === null) return null;
		expanded.push(...next);
	}
	return expanded;
};

const cssDiagnostic = (message: string): Diagnostic => ({
	rule: "css-invalid",
	severity: "error",
	message,
	clients: CLIENT_IDS,
	testedAt: null,
	source: null,
});

export const warningDiagnostic = (warning: Warning): Diagnostic =>
	cssDiagnostic(
		`${warning.message} at line ${warning.loc.line}, column ${warning.loc.column} of a <style> block. The invalid CSS was removed.`,
	);

const matchesAnyVisitor = (
	diagnostics: Diagnostic[],
): Visitor<CustomAtRules> => ({
	Rule: {
		style(rule) {
			const selectors: Selector[] = [];
			for (const selector of rule.value.selectors) {
				const expanded = expandMatchesAny(selector);
				if (expanded === null) {
					diagnostics.push(
						cssDiagnostic(
							"A selector uses :is() or :where() around a combinator. Gmail drops the whole <style> block on :is() and :where(), so the rule was removed.",
						),
					);
					return [];
				}
				selectors.push(...expanded);
			}
			return { ...rule, value: { ...rule.value, selectors } };
		},
	},
});

const pureColorDiagnostic = (from: string, to: string): Diagnostic => ({
	rule: "apple-mail-pure-color",
	severity: "warning",
	message: `Apple Mail recolours pure ${from} in dark mode, so mailemon wrote ${to} instead.`,
	clients: ["apple-mail-macos", "apple-mail-ios"],
	testedAt: null,
	source: null,
});

const pureColorVisitor = (
	diagnostics: Diagnostic[],
): Visitor<CustomAtRules> => {
	let white = false;
	let black = false;
	return {
		Color(color) {
			if (
				!(color instanceof Object) ||
				color.type !== "rgb" ||
				color.alpha !== 1
			)
				return color;
			if (color.r === 255 && color.g === 255 && color.b === 255) {
				if (!white) diagnostics.push(pureColorDiagnostic("#ffffff", "#fffffe"));
				white = true;
				return { ...color, b: 254 };
			}
			if (color.r === 0 && color.g === 0 && color.b === 0) {
				if (!black) diagnostics.push(pureColorDiagnostic("#000000", "#010101"));
				black = true;
				return { ...color, r: 1, g: 1, b: 1 };
			}
			return color;
		},
	};
};

const lowerSyntax = (code: string, diagnostics: Diagnostic[]): string => {
	const result = transform({
		filename: "email.css",
		code: encoder.encode(code),
		minify: true,
		errorRecovery: true,
		targets: EMAIL_TARGETS,
		visitor: composeVisitors([
			...(MATCHES_ANY.test(code) ? [matchesAnyVisitor(diagnostics)] : []),
			...(PURE_COLOR.test(code) ? [pureColorVisitor(diagnostics)] : []),
		]),
	});
	diagnostics.push(...result.warnings.map(warningDiagnostic));
	return decoder.decode(result.code);
};

const removeModernColors = (code: string): string =>
	MODERN_COLOR_FUNCTION.test(code)
		? decoder.decode(
				transform({
					filename: "email.css",
					code: encoder.encode(code),
					minify: true,
					targets: EMAIL_TARGETS,
					visitor: {
						Declaration(declaration) {
							return MODERN_COLOR.test(JSON.stringify(declaration))
								? []
								: declaration;
						},
					},
				}).code,
			)
		: code;

export const lowerStylesheet = (code: string): StylesheetResult => {
	const diagnostics: Diagnostic[] = [];
	const lowered = removeModernColors(lowerSyntax(code, diagnostics));
	return { code: lowered, diagnostics };
};

export const minifyStylesheet = (code: string): string =>
	decoder
		.decode(
			transform({
				filename: "email.css",
				code: encoder.encode(code),
				minify: true,
				targets: EMAIL_TARGETS,
			}).code,
		)
		.replaceAll("}}", "} }");

const SCOPE_CLASS_IN_CSS = /\.(svelte-[a-z0-9]+)/g;

export const scopeClassesIn = (code: string): Set<string> =>
	new Set(
		Array.from(code.matchAll(SCOPE_CLASS_IN_CSS), (match) => match[1] ?? ""),
	);

export const isScopeClass = (name: string): boolean => SCOPE_CLASS.test(name);
