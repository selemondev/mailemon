<script lang="ts">
	import { getSingletonHighlighter } from "shiki";
	import type { BundledLanguage, BundledTheme } from "shiki";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		code,
		lang,
		themes = { light: "github-light", dark: "github-dark" },
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLPreElement>, "children"> & {
		/** Source code to highlight. */
		code: string;
		/** Language of the code, any shiki bundled language. */
		lang: BundledLanguage;
		/** shiki themes for light and dark mode. Defaults to GitHub Light and GitHub Dark. */
		themes?: { light: BundledTheme; dark: BundledTheme };
	} = $props();

	const SPACE = "\xa0\u200D\u200B";
	const TAB = SPACE.repeat(4);
	const ITALIC = 1;
	const BOLD = 2;
	const UNDERLINE = 4;

	interface CodeToken {
		text: string;
		className: string;
		style: string | undefined;
	}

	interface Highlighted {
		lines: CodeToken[][];
		blockClass: string;
		css: string;
	}

	const PURE_COLORS = new Map([
		["#fff", "#fffffe"],
		["#ffffff", "#fffffe"],
		["#000", "#010101"],
		["#000000", "#010101"],
	]);

	const safeColor = (color: string): string => PURE_COLORS.get(color.toLowerCase()) ?? color;

	const nameOf = (color: string): string => color.replace("#", "").toLowerCase();

	const fontStyleOf = (flags: number): string | undefined => {
		const declarations = [
			flags & ITALIC ? "font-style:italic;" : "",
			flags & BOLD ? "font-weight:700;" : "",
			flags & UNDERLINE ? "text-decoration:underline;" : "",
		].join("");
		return declarations === "" ? undefined : declarations;
	};

	const highlight = async (): Promise<Highlighted> => {
		const highlighter = await getSingletonHighlighter({
			themes: [themes.light, themes.dark],
			langs: [lang],
		});
		const light = highlighter.getTheme(themes.light);
		const dark = highlighter.getTheme(themes.dark);
		const lightBackground = safeColor(light.bg);
		const darkBackground = safeColor(dark.bg);
		const colors = new Map<string, { light: string; dark: string }>();
		const lines = highlighter
			.codeToTokensWithThemes(code, { lang, themes: { light: themes.light, dark: themes.dark } })
			.map((line) =>
				line.map((token): CodeToken => {
					const lightColor = safeColor(token.variants.light?.color ?? light.fg);
					const darkColor = safeColor(token.variants.dark?.color ?? dark.fg);
					const name = `code-${nameOf(lightColor)}-${nameOf(darkColor)}`;
					colors.set(name, { light: lightColor, dark: darkColor });
					return {
						text: token.content.replaceAll("\t", TAB).replaceAll(" ", SPACE),
						className: name,
						style: fontStyleOf(token.variants.light?.fontStyle ?? 0),
					};
				}),
			);
		const blockClass = `code-block-${nameOf(lightBackground)}-${nameOf(darkBackground)}`;
		const lightRules = [...colors].map(([name, color]) => `.${name}{color:${color.light}}`);
		const darkRules = [...colors].map(([name, color]) => `.${name}{color:${color.dark}}`);
		const css = [
			`.${blockClass}{margin:0 0 16px;padding:16px;border-radius:6px;background-color:${lightBackground};color:${safeColor(light.fg)};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:14px;line-height:20px;white-space:pre-wrap;word-break:break-word}`,
			...lightRules,
			`@media (prefers-color-scheme: dark){.${blockClass}{background-color:${darkBackground};color:${safeColor(dark.fg)}}${darkRules.join("")}}`,
		].join("");
		return { lines, blockClass, css };
	};

	const highlighted = $derived(await highlight());
</script>

<svelte:head>
	{@html `<style>${highlighted.css}</style>`}
</svelte:head>

<pre {...rest} class={[highlighted.blockClass, className]}><code
		>{#each highlighted.lines as line, index (index)}{#each line as token, position (position)}<span
					class={token.className}
					style={token.style}>{token.text}</span
				>{/each}<br />{/each}</code
	></pre>
