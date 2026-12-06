import type { CheerioAPI } from "cheerio";

import { sizeDiagnostics } from "../core/post.js";
import type { ClientId, Diagnostic } from "../core/types.js";
import { GMAIL_GOOGLE_ACCOUNT_CLIENTS } from "./clients.js";

interface BlockDrop {
	pattern: RegExp;
	syntax: (match: RegExpExecArray) => string;
}

const COMMENTS_AND_STRINGS =
	/\/\*[^]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;

const COLOR_DROPS: readonly BlockDrop[] = [
	{
		pattern: /(?<![\w-])((?:rgb|hsl)a?)\(\s*[^\s,()]+\s+[^\s,()]/i,
		syntax: (match) => `space-separated ${match[1]?.toLowerCase()}()`,
	},
	{
		pattern:
			/(?<![\w-])(oklch|oklab|lab|lch|hwb|color|color-mix|cross-fade)\(/i,
		syntax: (match) => `${match[1]?.toLowerCase()}()`,
	},
];

const STYLE_BLOCK_DROPS: readonly BlockDrop[] = [
	{ pattern: /:is\(/i, syntax: () => ":is()" },
	{ pattern: /:where\(/i, syntax: () => ":where()" },
	{ pattern: /:not\([^()]*,/i, syntax: () => ":not() with a selector list" },
	{
		pattern: /\[[^\]]*\s[is]\s*\]/i,
		syntax: () => "an attribute selector with a case flag",
	},
	{
		pattern: /@media[^{]*\([^()]*[<>=]/i,
		syntax: () => "a range media query such as (width >= 500px)",
	},
	{ pattern: /\}\}/, syntax: () => "}} with no space between the braces" },
	...COLOR_DROPS,
];

const GMAIL_CLIENTS: readonly ClientId[] = [
	...GMAIL_GOOGLE_ACCOUNT_CLIENTS,
	"gmail-non-google-account",
];

const encoder = new TextEncoder();

const dropsIn = (code: string, drops: readonly BlockDrop[]): string[] => {
	const bare = code.replace(COMMENTS_AND_STRINGS, '""');
	return drops.flatMap((drop) => {
		const match = drop.pattern.exec(bare);
		return match === null ? [] : [drop.syntax(match)];
	});
};

const countBySyntax = (found: readonly string[]): Map<string, number> => {
	const counts = new Map<string, number>();
	for (const syntax of found) counts.set(syntax, (counts.get(syntax) ?? 0) + 1);
	return counts;
};

const blockDropDiagnostic = (
	syntax: string,
	count: number,
	target: "<style> block" | "style attribute",
	clients: readonly ClientId[],
): Diagnostic => ({
	rule: "gmail-css-syntax",
	severity: "error",
	message: `${count === 1 ? `1 ${target} uses` : `${count} ${target}s use`} ${syntax}. Gmail cannot parse it and removes every ${target} that contains it.`,
	clients,
	testedAt: null,
	source: null,
});

export const gmailDiagnostics = ($: CheerioAPI, html: string): Diagnostic[] => {
	const styles = $("style")
		.toArray()
		.map((element) => $(element).text());
	const blockDrops = countBySyntax(
		styles.flatMap((code) => dropsIn(code, STYLE_BLOCK_DROPS)),
	);
	const attributeDrops = countBySyntax(
		$("[style]")
			.toArray()
			.flatMap((element) => dropsIn(element.attribs.style ?? "", COLOR_DROPS)),
	);
	const styleChars = styles.reduce((total, code) => total + code.length, 0);
	return [
		...sizeDiagnostics(encoder.encode(html).length, styleChars),
		...[...blockDrops].map(([syntax, count]) =>
			blockDropDiagnostic(
				syntax,
				count,
				"<style> block",
				GMAIL_GOOGLE_ACCOUNT_CLIENTS,
			),
		),
		...[...attributeDrops].map(([syntax, count]) =>
			blockDropDiagnostic(syntax, count, "style attribute", GMAIL_CLIENTS),
		),
	];
};
