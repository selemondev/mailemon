import { transform } from "lightningcss";
import type {
	Declaration,
	MediaList,
	Rule,
	Selector,
	SelectorComponent,
	StyleRule,
	TokenOrValue,
} from "lightningcss";

import { warningDiagnostic } from "./css.js";
import type { ColorSchemeMode, Diagnostic } from "./types.js";
import { CLIENT_IDS } from "./types.js";

type TokenMap = Map<string, TokenOrValue[]>;

export interface ThemedStylesheets {
	base: string;
	dark: string;
	outlook: string;
	diagnostics: Diagnostic[];
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const parseRules = (code: string, diagnostics: Diagnostic[] = []): Rule[] => {
	let rules: Rule[] = [];
	const result = transform({
		filename: "theme.css",
		code: encoder.encode(code),
		errorRecovery: true,
		visitor: {
			StyleSheet(stylesheet) {
				rules = stylesheet.rules;
			},
		},
	});
	diagnostics.push(...result.warnings.map(warningDiagnostic));
	return rules;
};

export const printRules = (rules: Rule[]): string =>
	rules.length === 0
		? ""
		: decoder.decode(
				transform({
					filename: "theme.css",
					code: encoder.encode(""),
					visitor: {
						StyleSheet(stylesheet) {
							return { ...stylesheet, rules };
						},
					},
				}).code,
			);

const templateRules = parseRules(
	"@media (prefers-color-scheme: dark){a{color:red}}[data-ogsc] a{color:red}[data-ogsb] a{color:red}",
);

const queryOf = (rule: Rule | undefined): MediaList | null =>
	rule?.type === "media" ? rule.value.query : null;

const prefixOf = (rule: Rule | undefined): SelectorComponent[] =>
	rule?.type === "style" ? (rule.value.selectors[0] ?? []).slice(0, 2) : [];

const DARK_QUERY = queryOf(templateRules[0]);
const DARK_QUERY_KEY = JSON.stringify(DARK_QUERY);
const TEXT_PREFIX = prefixOf(templateRules[1]);
const BACKGROUND_PREFIX = prefixOf(templateRules[2]);

const TEXT_PROPERTIES = ["color"];
const BACKGROUND_PROPERTIES = ["background", "background-color"];

const isRootRule = (rule: StyleRule): boolean =>
	rule.selectors.length === 1 &&
	rule.selectors[0]?.length === 1 &&
	rule.selectors[0][0]?.type === "pseudo-class" &&
	rule.selectors[0][0].kind === "root";

const isDarkMedia = (query: MediaList): boolean =>
	JSON.stringify(query) === DARK_QUERY_KEY;

const OUTLOOK_ATTRIBUTES = ["data-ogsc", "data-ogsb"];

const isOutlookRule = (rule: StyleRule): boolean =>
	rule.selectors.every((selector) => {
		const first = selector[0];
		return (
			first?.type === "attribute" && OUTLOOK_ATTRIBUTES.includes(first.name)
		);
	});

const collectTokens = (rule: StyleRule, tokens: TokenMap): void => {
	for (const declaration of rule.declarations?.declarations ?? []) {
		if (declaration.property === "custom") {
			tokens.set(declaration.value.name, declaration.value.value);
		}
	}
};

const usesVariable = (tokens: TokenOrValue[]): boolean =>
	tokens.some(
		(token) =>
			token.type === "var" ||
			(token.type === "function" && usesVariable(token.value.arguments)),
	);

type Resolution =
	| { kind: "resolved"; tokens: TokenOrValue[] }
	| { kind: "missing"; name: string };

const resolveTokens = (
	tokens: TokenOrValue[],
	map: TokenMap,
	seen: ReadonlySet<string>,
): Resolution => {
	const resolved: TokenOrValue[] = [];
	for (const token of tokens) {
		if (token.type === "function") {
			const args = resolveTokens(token.value.arguments, map, seen);
			if (args.kind === "missing") return args;
			resolved.push({
				...token,
				value: { ...token.value, arguments: args.tokens },
			});
			continue;
		}
		if (token.type !== "var") {
			resolved.push(token);
			continue;
		}
		const name = token.value.name.ident;
		const value = seen.has(name)
			? null
			: (map.get(name) ?? token.value.fallback ?? null);
		if (value === null) return { kind: "missing", name };
		const inner = resolveTokens(value, map, new Set([...seen, name]));
		if (inner.kind === "missing") return inner;
		resolved.push(...inner.tokens);
	}
	return { kind: "resolved", tokens: resolved };
};

const unknownTokenDiagnostic = (
	name: string,
	property: string,
): Diagnostic => ({
	rule: "unknown-token",
	severity: "error",
	message: `${property} reads ${name}, but no :root rule defines ${name} and the var() has no fallback. The declaration was removed.`,
	clients: CLIENT_IDS,
	testedAt: null,
	source: null,
});

interface ThemeContext {
	light: TokenMap;
	dark: TokenMap;
	diagnostics: Diagnostic[];
}

const resolveDeclarations = (
	declarations: Declaration[] | undefined,
	map: TokenMap,
	context: ThemeContext,
): Declaration[] => {
	const resolved: Declaration[] = [];
	for (const declaration of declarations ?? []) {
		if (declaration.property === "custom") continue;
		if (
			declaration.property !== "unparsed" ||
			!usesVariable(declaration.value.value)
		) {
			resolved.push(declaration);
			continue;
		}
		const value = resolveTokens(declaration.value.value, map, new Set());
		if (value.kind === "missing") {
			context.diagnostics.push(
				unknownTokenDiagnostic(
					value.name,
					declaration.value.propertyId.property,
				),
			);
			continue;
		}
		resolved.push({
			property: "unparsed",
			value: { ...declaration.value, value: value.tokens },
		});
	}
	return resolved;
};

const resolveRule = (
	rule: StyleRule,
	map: TokenMap,
	context: ThemeContext,
): StyleRule => ({
	...rule,
	declarations: {
		declarations: resolveDeclarations(
			rule.declarations?.declarations,
			map,
			context,
		),
		importantDeclarations: resolveDeclarations(
			rule.declarations?.importantDeclarations,
			map,
			context,
		),
	},
});

const changedInDark = (
	declaration: Declaration,
	context: ThemeContext,
): boolean =>
	declaration.property === "unparsed" &&
	usesVariable(declaration.value.value) &&
	JSON.stringify(
		resolveTokens(declaration.value.value, context.light, new Set()),
	) !==
		JSON.stringify(
			resolveTokens(declaration.value.value, context.dark, new Set()),
		);

const darkVariant = (
	rule: StyleRule,
	context: ThemeContext,
): StyleRule | null => {
	const changed = [
		...(rule.declarations?.declarations ?? []),
		...(rule.declarations?.importantDeclarations ?? []),
	].filter((declaration) => changedInDark(declaration, context));
	if (changed.length === 0) return null;
	return {
		...rule,
		declarations: {
			declarations: [],
			importantDeclarations: resolveDeclarations(
				changed,
				context.dark,
				context,
			),
		},
	};
};

const asImportant = (rule: StyleRule, context: ThemeContext): StyleRule => {
	const resolved = resolveRule(rule, context.dark, context);
	return {
		...resolved,
		declarations: {
			declarations: [],
			importantDeclarations: [
				...(resolved.declarations?.declarations ?? []),
				...(resolved.declarations?.importantDeclarations ?? []),
			],
		},
	};
};

const propertyName = (declaration: Declaration): string =>
	declaration.property === "unparsed"
		? declaration.value.propertyId.property
		: declaration.property;

const outlookVariant = (
	rule: StyleRule,
	properties: readonly string[],
	prefix: SelectorComponent[],
): StyleRule | null => {
	const important = (rule.declarations?.importantDeclarations ?? []).filter(
		(declaration) => properties.includes(propertyName(declaration)),
	);
	if (important.length === 0) return null;
	const selectors: Selector[] = rule.selectors.map((selector) => [
		...prefix,
		...selector,
	]);
	return {
		...rule,
		selectors,
		declarations: { declarations: [], importantDeclarations: important },
	};
};

const styleRule = (value: StyleRule): Rule => ({ type: "style", value });

export const applyTheme = (
	code: string,
	mode: ColorSchemeMode,
): ThemedStylesheets => {
	const context: ThemeContext = {
		light: new Map(),
		dark: new Map(),
		diagnostics: [],
	};
	const rules = parseRules(code, context.diagnostics);
	const authoredDark: StyleRule[] = [];
	const authoredOutlook: StyleRule[] = [];
	const remaining: Rule[] = [];
	for (const rule of rules) {
		if (rule.type === "style" && isRootRule(rule.value)) {
			collectTokens(rule.value, context.light);
			continue;
		}
		if (rule.type === "style" && isOutlookRule(rule.value)) {
			authoredOutlook.push(rule.value);
			continue;
		}
		if (rule.type === "media" && isDarkMedia(rule.value.query)) {
			for (const inner of rule.value.rules) {
				if (inner.type !== "style") continue;
				if (isRootRule(inner.value)) collectTokens(inner.value, context.dark);
				else authoredDark.push(inner.value);
			}
			continue;
		}
		remaining.push(rule);
	}
	for (const [name, value] of context.light) {
		if (!context.dark.has(name)) context.dark.set(name, value);
	}

	const base: Rule[] = [];
	const dark: StyleRule[] = [];
	for (const rule of remaining) {
		if (rule.type === "style") {
			base.push(styleRule(resolveRule(rule.value, context.light, context)));
			const variant = darkVariant(rule.value, context);
			if (variant !== null) dark.push(variant);
			continue;
		}
		if (rule.type === "media") {
			base.push({
				...rule,
				value: {
					...rule.value,
					rules: rule.value.rules.map((inner) =>
						inner.type === "style"
							? styleRule(resolveRule(inner.value, context.light, context))
							: inner,
					),
				},
			});
			continue;
		}
		base.push(rule);
	}
	dark.push(...authoredDark.map((rule) => asImportant(rule, context)));

	if (mode === "light-only" || DARK_QUERY === null) {
		return {
			base: printRules(base),
			dark: "",
			outlook: "",
			diagnostics: context.diagnostics,
		};
	}

	const outlook = [
		...dark.flatMap((rule) =>
			[
				outlookVariant(rule, TEXT_PROPERTIES, TEXT_PREFIX),
				outlookVariant(rule, BACKGROUND_PROPERTIES, BACKGROUND_PREFIX),
			].flatMap((variant) => (variant === null ? [] : [styleRule(variant)])),
		),
		...authoredOutlook.map((rule) => styleRule(asImportant(rule, context))),
	];
	return {
		base: printRules(base),
		dark:
			dark.length === 0
				? ""
				: printRules([
						{
							type: "media",
							value: {
								query: DARK_QUERY,
								rules: dark.map(styleRule),
								loc: { source_index: 0, line: 0, column: 0 },
							},
						},
					]),
		outlook: printRules(outlook),
		diagnostics: context.diagnostics,
	};
};
