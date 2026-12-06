import { describe, expect, it } from "bun:test";

import { renderDocument } from "../../src/core/index.ts";

const withoutComments = (html: string): string =>
	html.replace(/<!--[\s\S]*?-->/g, "");

const styleOf = (html: string): string =>
	/<style>([\s\S]*?)<\/style>/.exec(withoutComments(html))?.[1] ?? "";

describe("renderDocument", () => {
	it("removes every hydration marker form and keeps Outlook conditional comments", () => {
		const { html } = renderDocument({
			head: "<!--1mm22br-->",
			body: "<!--[--><p>a</p><!--[!--><p>b</p><!--]--><!--[0--><!--[-1--><!---->c<!--]--><!--1z141z3-->{{ name }}<!----><!--[if mso]><i>x</i><![endif]--><!-- note -->",
		});
		expect(html).not.toMatch(/<!--(\[!?-?\d*|\]|[0-9a-z]{1,7})-->/);
		expect(html).toContain("<!--[if mso]><i>x</i><![endif]-->");
		expect(html).toContain("<!-- note -->");
		expect(html).toContain("<p>a</p><p>b</p>c{{ name }}<!--[if mso]>");
	});

	it("starts with the HTML5 doctype and writes lang and dir", () => {
		const { html } = renderDocument(
			{ head: "", body: "<p>x</p>" },
			{ lang: "sw", dir: "rtl" },
		);
		expect(html.startsWith('<!DOCTYPE html><html lang="sw" dir="rtl" ')).toBe(
			true,
		);
	});

	it("keeps entities and merge tags byte for byte", () => {
		const body =
			'<a href="https://x.dev/?a=1&amp;b=2" title="&quot;q&quot;">{{ name }} &amp; &nbsp;&copy; \'{{ x "y" }}\'</a>';
		const { html } = renderDocument({ head: "", body });
		expect(html).toContain(body);
	});

	it("inlines by specificity and keeps media rules in one style block", () => {
		const { html } = renderDocument({
			head: "<style>.a{color:#111111}p.a{color:#222222}@media (prefers-color-scheme: dark){.a{color:#eeeeee!important}}</style>",
			body: '<p class="a">x</p>',
		});
		expect(html).toContain('<p class="a" style="color: #222;">x</p>');
		expect(styleOf(html)).toBe(
			":root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme:dark){.a{color:#eee!important} }",
		);
	});

	it("writes Gmail-safe CSS for modern syntax", () => {
		const { html, diagnostics } = renderDocument({
			head: "<style>.a{color:rgb(1 2 3 / 50%)}.b{&:hover{color:oklch(70% 0.1 200)}}:is(.c,.d){margin:0}@media (width >= 500px){.a{color:color-mix(in srgb, red 50%, blue)}}</style>",
			body: '<p class="a b c">x</p><p class="d">y</p>',
		});
		const style = styleOf(html);
		expect(html).toContain("color: rgba(1,2,3,.5)");
		expect(html).toContain('<p style="margin: 0;">y</p>');
		expect(style).toContain(".b:hover{color:#40b1b7}");
		expect(style).toContain("@media (min-width:500px){.a{color:purple} }");
		expect(style).not.toMatch(
			/:is\(|:where\(|-webkit-any|oklch|lab\(|color-mix|>=|\}\}/,
		);
		expect(diagnostics).toEqual([]);
	});

	it("removes rules that wrap a combinator in :is() and reports them", () => {
		const { html, diagnostics } = renderDocument({
			head: "<style>:is(.a .b){color:red}.c{color:blue}</style>",
			body: '<p class="a"><span class="b c">x</span></p>',
		});
		expect(html).toContain('style="color: #00f;"');
		expect(html).not.toContain("color: red");
		expect(diagnostics.map((diagnostic) => diagnostic.rule)).toEqual([
			"css-invalid",
		]);
	});

	it("reports invalid CSS and keeps the valid rules", () => {
		const { html, diagnostics } = renderDocument({
			head: "<style>.a{color:red}.b{color: red !importnt}</style>",
			body: '<p class="a">x</p>',
		});
		expect(html).toContain('style="color: red;"');
		expect(diagnostics.length).toBeGreaterThan(0);
		expect(
			diagnostics.every((diagnostic) => diagnostic.severity === "error"),
		).toBe(true);
	});

	it("moves a style block from the body into the head", () => {
		const { html } = renderDocument({
			head: "",
			body: '<style>@media (max-width:600px){.a{width:100%}}</style><p class="a">x</p>',
		});
		expect(html).toMatch(
			/<head>.*<style>@media \(max-width:600px\)\{\.a\{width:100%\} \}<\/style><\/head><body style="margin:0;padding:0;"><span style="display:none">.*<\/span><p class="a">x<\/p><\/body>/,
		);
	});

	it("writes no style block for an empty body", () => {
		const result = renderDocument({ head: "", body: "" });
		expect(withoutComments(result.html)).not.toContain("<style>");
		expect(result.size.styleChars).toBe(0);
		expect(result.size.bytes).toBe(
			new TextEncoder().encode(result.html).length,
		);
	});
});
