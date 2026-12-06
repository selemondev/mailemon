import { describe, expect, it } from "bun:test";

import { renderDocument } from "../../src/core/index.ts";

const bodyOf = (html: string): string =>
	/<body[^>]*><span style="display:none">.*?<\/span>([\s\S]*)<\/body>/.exec(
		html,
	)?.[1] ?? "";

const stylesOf = (html: string): string[] =>
	Array.from(
		html
			.replace(/<!--[\s\S]*?-->/g, "")
			.matchAll(/<style>([\s\S]*?)<\/style>/g),
		(match) => match[1] ?? "",
	);

describe("attributes", () => {
	it("writes six-digit hex in bgcolor and color attributes", () => {
		const { html } = renderDocument({
			head: "",
			body: '<table bgcolor="#fA0"><tr><td bgcolor="#123456"><font color="#abc">x</font></td></tr></table>',
		});
		expect(html).toContain('bgcolor="#ffAA00"');
		expect(html).toContain('bgcolor="#123456"');
		expect(html).toContain('color="#aabbcc"');
	});

	it("gives every table presentation role and zero spacing without overriding authored values", () => {
		const { html } = renderDocument({
			head: "",
			body: '<table><tr><td>a</td></tr></table><table role="grid" cellpadding="4"><tr><td>b</td></tr></table>',
		});
		expect(bodyOf(html)).toBe(
			'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td>a</td></tr></table><table role="grid" cellpadding="4" cellspacing="0" border="0"><tr><td>b</td></tr></table>',
		);
	});

	it("writes an empty alt on images without one and warns once with the count", () => {
		const { html, diagnostics } = renderDocument({
			head: "",
			body: '<img src="a.png"><img src="b.png"><img src="c.png" alt="Logo">',
		});
		expect(html).toContain('<img src="a.png" alt="">');
		expect(html).toContain('<img src="c.png" alt="Logo">');
		expect(diagnostics.map((diagnostic) => diagnostic.message)).toEqual([
			'2 images have no alt text, so mailemon wrote alt="". Screen readers skip them, and clients that block images show nothing in their place.',
		]);
	});
});

describe("purge", () => {
	it("removes rules for classes and ids the email does not use and keeps client hooks", () => {
		const { html } = renderDocument({
			head: `<style>
				.used:hover{color:#123456}
				.unused:hover{color:#654321}
				#hero:hover{color:#111111}
				#missing:hover{color:#222222}
				u + .body .used{color:#333333}
				@media (max-width:600px){.unused{width:100%}}
			</style>`,
			body: '<p class="used other" id="hero">x</p>',
		});
		expect(stylesOf(html)).toEqual([
			".used:hover{color:#123456}#hero:hover{color:#111}u+.body .used{color:#333}",
		]);
		expect(html).toContain('<p class="used" id="hero">x</p>');
		expect(html).toContain('<body class="body" style="margin:0;padding:0;">');
	});
});

describe("minify", () => {
	it("merges longhands, minifies inline styles and collapses whitespace outside pre", () => {
		const { html } = renderDocument(
			{
				head: "<style>.a{padding-top:4px;padding-right:8px;padding-bottom:4px;padding-left:8px;color:#111111}</style>",
				body: '<div class="a">\n   Hello\n   <b>there</b>\n</div>\n<pre>  keep\n  this</pre>\n<!--[if mso]><p>  o  </p><![endif]-->',
			},
			{ minify: true },
		);
		expect(bodyOf(html)).toBe(
			'<div style="color:#111;padding:4px 8px"> Hello <b>there</b></div><pre>  keep\n  this</pre><!--[if mso]><p>  o  </p><![endif]-->',
		);
	});

	it("keeps no-break spaces and zero-width preview padding", () => {
		const padding = "\xa0\u200C\u200B\u200D\uFEFF".repeat(3);
		const { html, text } = renderDocument(
			{
				head: "",
				body: `<div data-skip-in-text>Hi${padding}</div><p>10\xa0kg \n  total</p>`,
			},
			{ minify: true, plainText: true },
		);
		expect(bodyOf(html)).toBe(
			`<div data-skip-in-text="">Hi${padding}</div><p>10\xa0kg total</p>`,
		);
		expect(text).toBe("10\xa0kg total");
	});

	it("keeps whitespace as written by default", () => {
		const { html } = renderDocument({ head: "", body: "<p>a\n  b</p>" });
		expect(html).toContain("<p>a\n  b</p>");
	});
});

describe("plain text", () => {
	it("is null unless asked for", () => {
		expect(renderDocument({ head: "", body: "<p>x</p>" }).text).toBeNull();
	});

	it("writes blocks on their own lines, links with their URL, and skips hidden and Outlook-only content", () => {
		const { text } = renderDocument(
			{
				head: "<title>Subject</title>",
				body: `<div data-skip-in-text style="display:none">Preview text</div>
<h1>Your receipt</h1>
<p>Thanks,<br>Ada</p>
<table><tr><td>Item</td><td>$3.00</td></tr></table>
<p><a href="https://example.com/orders/1">View order</a> or <a href="https://example.com">https://example.com</a></p>
<!--[if mso]><p>Outlook only</p><![endif]-->`,
			},
			{ plainText: true },
		);
		expect(text).toBe(
			"Your receipt\n\nThanks,\nAda\n\nItem\n\n$3.00\n\nView order (https://example.com/orders/1) or https://example.com",
		);
	});
});

describe("plain text entities", () => {
	it("decodes entities in text and link addresses", () => {
		const { text } = renderDocument(
			{
				head: "",
				body: '<p>Fish &amp; chips &lt;3&nbsp;you</p><p><a href="https://x.dev/?a=1&amp;b=2">Open</a></p>',
			},
			{ plainText: true },
		);
		expect(text).toBe(
			"Fish & chips <3\u00a0you\n\nOpen (https://x.dev/?a=1&b=2)",
		);
	});
});

describe("size limits", () => {
	it("warns over 51,200 bytes", () => {
		const { diagnostics } = renderDocument({
			head: "",
			body: `<p>${"a".repeat(60_000)}</p>`,
		});
		expect(
			diagnostics.map((diagnostic) => [diagnostic.rule, diagnostic.severity]),
		).toEqual([["email-size", "warning"]]);
	});

	it("reports Gmail clipping over 102,400 bytes", () => {
		const { diagnostics } = renderDocument({
			head: "",
			body: `<p>${"a".repeat(110_000)}</p>`,
		});
		expect(
			diagnostics.map((diagnostic) => [diagnostic.rule, diagnostic.severity]),
		).toEqual([["gmail-clip", "error"]]);
	});

	it("reports style blocks over Gmail's 16,384 characters", () => {
		const rules = Array.from(
			{ length: 1500 },
			(_, index) => `.c${index}:hover{color:#123456}`,
		).join("");
		const classes = Array.from(
			{ length: 1500 },
			(_, index) => `c${index}`,
		).join(" ");
		const { diagnostics, size } = renderDocument({
			head: `<style>${rules}</style>`,
			body: `<p class="${classes}">x</p>`,
		});
		expect(size.styleChars).toBeGreaterThan(16_384);
		expect(diagnostics.map((diagnostic) => diagnostic.rule)).toEqual([
			"gmail-style-limit",
		]);
	});
});
