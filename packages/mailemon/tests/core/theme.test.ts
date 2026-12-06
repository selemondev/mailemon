import { describe, expect, it } from "bun:test";

import { renderDocument } from "../../src/core/index.ts";
import type { ColorSchemeMode } from "../../src/core/index.ts";

const THEME = `:root{--surface:#fafafa;--ink:#111111;--accent:#0b5cff}
@media (prefers-color-scheme: dark){:root{--surface:#121212;--ink:#f2f2f2}}
.card{background-color:var(--surface);color:var(--ink);padding:8px}
.link{color:var(--accent)}`;

const BODY =
	'<div class="card"><a class="link" href="#">Open</a><p class="note">Note</p></div>';

const renderTheme = (mode?: ColorSchemeMode, css = THEME) =>
	renderDocument(
		{ head: `<style>${css}</style>`, body: BODY },
		mode === undefined ? {} : { colorScheme: mode },
	);

const metaOf = (html: string): string[] =>
	Array.from(
		html.matchAll(
			/<meta name="(color-scheme|supported-color-schemes)" content="([^"]+)">/g,
		),
		(match) => `${match[1]}=${match[2]}`,
	);

const stylesOf = (html: string): string[] =>
	Array.from(
		html
			.replace(/<!--[\s\S]*?-->/g, "")
			.matchAll(/<style>([\s\S]*?)<\/style>/g),
		(match) => match[1] ?? "",
	);

describe("colour scheme modes", () => {
	it("designed is the default: Gmail stays light and other clients get the dark tokens", () => {
		const { html, diagnostics } = renderTheme();
		expect(metaOf(html)).toEqual([
			"color-scheme=light only",
			"supported-color-schemes=light only",
		]);
		expect(stylesOf(html)).toEqual([
			":root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme:dark){.card{color:#f2f2f2!important;background-color:#121212!important} }",
			"[data-ogsc] .card{color:#f2f2f2!important}[data-ogsb] .card{background-color:#121212!important}",
		]);
		expect(html).toContain(
			'<div class="card" style="color: #111; background-color: #fafafa; padding: 8px;">',
		);
		expect(html).toContain('<a href="#" style="color: #0b5cff;">');
		expect(diagnostics).toEqual([]);
	});

	it("light-only keeps the light design and drops every dark rule", () => {
		const { html } = renderTheme(
			"light-only",
			`${THEME}@media (prefers-color-scheme: dark){.link{color:#ffcc00}}`,
		);
		expect(metaOf(html)).toEqual([
			"color-scheme=light only",
			"supported-color-schemes=light only",
		]);
		expect(html).not.toMatch(/prefers-color-scheme|data-ogs|#121212|#fc0/);
	});

	it("moves hand-written Outlook.com rules into the Outlook block with !important and dark tokens", () => {
		const { html } = renderTheme(
			undefined,
			`${THEME}[data-ogsc] .note{display:none;color:var(--ink)}[data-ogsb] .card{border-color:#333333}`,
		);
		expect(stylesOf(html).at(-1)).toBe(
			"[data-ogsc] .card{color:#f2f2f2!important}[data-ogsb] .card{background-color:#121212!important}[data-ogsc] .note{color:#f2f2f2!important;display:none!important}[data-ogsb] .card{border-color:#333!important}",
		);
		expect(html).toContain('<p class="note">Note</p>');
	});

	it("keeps hand-written Outlook.com rules when the email has no dark tokens, and drops them in light-only", () => {
		const css = "[data-ogsc] .note{display:none}";
		expect(stylesOf(renderTheme(undefined, css).html)).toEqual([
			"[data-ogsc] .note{display:none!important}",
		]);
		expect(renderTheme("light-only", css).html).not.toContain("data-ogsc");
	});

	it("auto lets every client darken the email", () => {
		const { html } = renderTheme("auto");
		expect(metaOf(html)).toEqual([
			"color-scheme=light dark",
			"supported-color-schemes=light dark",
		]);
		expect(stylesOf(html)[0]).toContain("@media (prefers-color-scheme:dark)");
	});

	it("falls back to light only when the email has no dark styles", () => {
		const { html } = renderTheme("auto", ".card{color:#111111}");
		expect(metaOf(html)).toEqual([
			"color-scheme=light only",
			"supported-color-schemes=light only",
		]);
		expect(stylesOf(html)).toEqual([]);
	});
});

describe("theme tokens", () => {
	it("resolves tokens inside functions, chains and fallbacks", () => {
		const { html, diagnostics } = renderTheme(
			"designed",
			`:root{--base:#222222;--line:var(--base);--size:2px}
.card{border:var(--size) solid var(--line);color:var(--missing, #333333);margin:calc(var(--size) * 2)}`,
		);
		expect(html).toContain("border: 2px solid #222;");
		expect(html).toContain("color: #333;");
		expect(html).toContain("margin: 4px;");
		expect(diagnostics).toEqual([]);
	});

	it("removes declarations that read an unknown or circular token and reports each one", () => {
		const { html, diagnostics } = renderTheme(
			"designed",
			":root{--a:var(--b);--b:var(--a)}.card{color:var(--nope);background-color:var(--a);padding:8px}",
		);
		expect(html).toContain('<div style="padding: 8px;">');
		expect(
			diagnostics.map((diagnostic) => [diagnostic.rule, diagnostic.severity]),
		).toEqual([
			["unknown-token", "error"],
			["unknown-token", "error"],
		]);
	});

	it("writes no dark rule for a token that has no dark value", () => {
		const { html } = renderTheme();
		expect(html).not.toMatch(/\.link\{/);
	});

	it("marks hand-written dark rules important so they beat inline styles", () => {
		const { html } = renderTheme(
			"designed",
			".note{color:#333333}@media (prefers-color-scheme: dark){.note{color:#dddddd}}",
		);
		expect(stylesOf(html)).toEqual([
			":root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme:dark){.note{color:#ddd!important} }",
			"[data-ogsc] .note{color:#ddd!important}",
		]);
	});

	it("keeps the Outlook rules in their own block after the dark block", () => {
		const { html } = renderTheme(
			"designed",
			`${THEME}.card:hover{color:#000001}`,
		);
		const styles = stylesOf(html);
		expect(styles.map((style) => style.slice(0, 12))).toEqual([
			".card:hover{",
			":root{color-",
			"[data-ogsc] ",
		]);
	});
});

describe("Apple Mail pure colours", () => {
	it("moves pure white and pure black one step and warns once for each", () => {
		const { html, diagnostics } = renderTheme(
			"designed",
			".card{background-color:#ffffff;color:#000}.link{color:white;border-color:black}",
		);
		expect(html).toContain("background-color: #fffffe");
		expect(html).toContain("color: #010101");
		expect(html).not.toMatch(/#fff[;"]|#ffffff|#000[;"]|white|black/);
		expect(
			diagnostics.map((diagnostic) => diagnostic.message).toSorted(),
		).toEqual([
			"Apple Mail recolours pure #000000 in dark mode, so mailemon wrote #010101 instead.",
			"Apple Mail recolours pure #ffffff in dark mode, so mailemon wrote #fffffe instead.",
		]);
	});
});
