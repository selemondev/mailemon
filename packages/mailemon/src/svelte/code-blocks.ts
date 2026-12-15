import { decodeHTML } from "entities";
import type { BundledLanguage, BundledTheme } from "shiki";

import { CODE_SOURCE } from "../core/outputs.js";
import { escapeAttribute } from "../core/shell.js";

export const CODE_BLOCK_CLASS = "mailemon-code-block";

export interface CodeBlockRequest {
	code: string;
	lang: BundledLanguage;
	themes: { light: BundledTheme; dark: BundledTheme };
}

interface Highlighted {
	source: string;
	blockClass: string;
	content: string;
	css: string;
}

const PLACEHOLDER = /<pre([^>]*?) data-mailemon-code="([^"]*)"([^>]*)><\/pre>/g;

const SPACE = "\xa0\u200D\u200B";
const TAB = SPACE.repeat(4);
const ITALIC = 1;
const BOLD = 2;
const UNDERLINE = 4;

const PURE_COLORS = new Map([
	["#fff", "#fffffe"],
	["#ffffff", "#fffffe"],
	["#000", "#010101"],
	["#000000", "#010101"],
]);

const safeColor = (color: string): string =>
	PURE_COLORS.get(color.toLowerCase()) ?? color;

const nameOf = (color: string): string => color.replace("#", "").toLowerCase();

const escapeText = (text: string): string =>
	text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const fontStyleOf = (flags: number): string => {
	const declarations = [
		flags & ITALIC ? "font-style:italic;" : "",
		flags & BOLD ? "font-weight:700;" : "",
		flags & UNDERLINE ? "text-decoration:underline;" : "",
	].join("");
	return declarations === "" ? "" : ` style="${declarations}"`;
};

const highlight = async ({
	code,
	lang,
	themes,
}: CodeBlockRequest): Promise<Highlighted> => {
	const { getSingletonHighlighter } = await import("shiki");
	const highlighter = await getSingletonHighlighter({
		themes: [themes.light, themes.dark],
		langs: [lang],
	});
	const light = highlighter.getTheme(themes.light);
	const dark = highlighter.getTheme(themes.dark);
	const lightBackground = safeColor(light.bg);
	const darkBackground = safeColor(dark.bg);
	const colors = new Map<string, { light: string; dark: string }>();
	const content = highlighter
		.codeToTokensWithThemes(code, { lang, themes })
		.map((line) => {
			const tokens = line.map((token) => {
				const lightColor = safeColor(token.variants.light?.color ?? light.fg);
				const darkColor = safeColor(token.variants.dark?.color ?? dark.fg);
				const name = `code-${nameOf(lightColor)}-${nameOf(darkColor)}`;
				colors.set(name, { light: lightColor, dark: darkColor });
				const text = escapeText(
					token.content.replaceAll("\t", TAB).replaceAll(" ", SPACE),
				);
				return `<span class="${name}"${fontStyleOf(token.variants.light?.fontStyle ?? 0)}>${text}</span>`;
			});
			return `${tokens.join("")}<br />`;
		})
		.join("");
	const blockClass = `code-block-${nameOf(lightBackground)}-${nameOf(darkBackground)}`;
	const lightRules = [...colors].map(
		([name, color]) => `.${name}{color:${color.light}}`,
	);
	const darkRules = [...colors].map(
		([name, color]) => `.${name}{color:${color.dark}}`,
	);
	const css = [
		`.${blockClass}{margin:0 0 16px;padding:16px;border-radius:6px;background-color:${lightBackground};color:${safeColor(light.fg)};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:14px;line-height:20px;white-space:pre-wrap;word-break:break-word}`,
		...lightRules,
		`@media (prefers-color-scheme: dark){.${blockClass}{background-color:${darkBackground};color:${safeColor(dark.fg)}}${darkRules.join("")}}`,
	].join("");
	return { source: code, blockClass, content: `<code>${content}</code>`, css };
};

export const highlightCodeBlocks = async (
	body: string,
	plainText = false,
): Promise<{ body: string; css: string }> => {
	if (!body.includes(" data-mailemon-code=")) return { body, css: "" };
	const blocks = await Promise.all(
		Array.from(body.matchAll(PLACEHOLDER), (match) => {
			const request: CodeBlockRequest = JSON.parse(decodeHTML(match[2]!));
			return highlight(request);
		}),
	);
	let index = 0;
	const highlighted = body.replace(
		PLACEHOLDER,
		(_, before: string, __, after: string) => {
			const block = blocks[index++]!;
			const attributes = `${before}${after}`.replace(
				CODE_BLOCK_CLASS,
				block.blockClass,
			);
			const source = plainText
				? ` ${CODE_SOURCE}="${escapeAttribute(block.source)}"`
				: "";
			return `<pre${attributes}${source}>${block.content}</pre>`;
		},
	);
	return { body: highlighted, css: blocks.map((block) => block.css).join("") };
};
