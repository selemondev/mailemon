import { describe, expect, it } from "bun:test";
import { readdir } from "node:fs/promises";

import { compile } from "svelte/compiler";

import { render } from "../../src/index.ts";
import ContentCode from "../fixtures/ContentCode.svelte";
import ContentCodeMessage from "../fixtures/ContentCodeMessage.svelte";
import ContentFont from "../fixtures/ContentFont.svelte";
import ContentImg from "../fixtures/ContentImg.svelte";
import ContentPreview from "../fixtures/ContentPreview.svelte";
import ContentRaw from "../fixtures/ContentRaw.svelte";
import ContentThemed from "../fixtures/ContentThemed.svelte";
import ContentTypography from "../fixtures/ContentTypography.svelte";

const FONT_STACK =
	"-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";

const PADDING = "\xa0\u200C\u200B\u200D\uFEFF";

const bodyOf = (html: string): string =>
	html.slice(
		html.indexOf("</xml><![endif]--></span>") + 25,
		html.lastIndexOf("</body>"),
	);

const stylesOf = (html: string): string[] =>
	Array.from(
		html
			.replace(/<!--\[if mso\]><style>[\s\S]*?<!\[endif\]-->/, "")
			.matchAll(/<style>([\s\S]*?)<\/style>/g),
		(match) => match[1] ?? "",
	);

const previewOf = (html: string): string =>
	/<div style="[^"]*mso-hide: all;" data-skip-in-text="true">([^<]*)<\/div>/.exec(
		html,
	)?.[1] ?? "";

describe("Text, Heading, Link and Hr", () => {
	it("inline the default theme and let the style prop win", async () => {
		const { html, diagnostics } = await render(ContentTypography);
		const body = bodyOf(html);
		expect(body).toContain(
			`<h1 style="color: #1a1a1a; margin: 0 0 16px; font-family: ${FONT_STACK}; font-weight: 700; font-size: 32px; line-height: 40px;">Welcome</h1>`,
		);
		expect(body).toContain(
			`<h3 style="margin: 0 0 16px; font-family: ${FONT_STACK}; font-weight: 700; font-size: 20px; line-height: 28px; color: #333333;">Details</h3>`,
		);
		expect(body).toContain(
			`<p style="color: #1a1a1a; margin: 0 0 16px; font-family: ${FONT_STACK}; font-size: 16px; line-height: 24px;">Hello <a href="https://example.com/?a=1&amp;b=2" style="color: #0b5cff; text-decoration: underline;">your account</a></p>`,
		);
		expect(body).toContain('line-height: 24px; margin: 0;">Small print</p>');
		expect(body).toContain(
			'<a href="https://example.com/new" target="_blank" style="color: #0b5cff; text-decoration: underline;">New tab</a>',
		);
		expect(body).toContain(
			'<hr style="border: none; border-top: 1px solid #e5e5e5; width: 100%; margin: 24px 0;">',
		);
		expect(body.match(/target=/g)).toHaveLength(1);
		expect(diagnostics).toEqual([]);
	});

	it("take dark values from the theme tokens for prefers-color-scheme and Outlook.com", async () => {
		const { html } = await render(ContentThemed);
		const [dark, outlook] = stylesOf(html);
		expect(dark).toMatch(/\.text\.svelte-\w+\{color:#eee!important\}/);
		expect(dark).toMatch(/\.link\.svelte-\w+\{color:#7aa7ff!important\}/);
		expect(outlook).toMatch(
			/\[data-ogsc\] \.text\.svelte-\w+\{color:#eee!important\}/,
		);
		expect(outlook).toMatch(
			/\[data-ogsc\] \.link\.svelte-\w+\{color:#7aa7ff!important\}/,
		);
	});

	it("drop every dark rule in light-only mode", async () => {
		const { html } = await render(ContentThemed, { colorScheme: "light-only" });
		expect(html).not.toMatch(/prefers-color-scheme|data-ogs|#7aa7ff/);
		expect(html).toContain('style="color: #222; margin: 0 0 16px;');
	});
});

describe("Img", () => {
	it("writes one image with size attributes and CSS pixels and no dark swap without darkSrc", async () => {
		const { html } = await render(ContentImg, {
			props: { width: 120, height: 40 },
		});
		expect(bodyOf(html)).toBe(
			'<img src="https://example.com/logo.png?v=1&amp;size=2" alt="Acme" width="120" height="40" style="border: 0; outline: none; text-decoration: none; display: block; width: 120px; height: 40px;">',
		);
		expect(stylesOf(html)).toEqual([]);
	});

	it("keeps an empty alt for a decorative image without a diagnostic", async () => {
		const { html, diagnostics } = await render(ContentImg, {
			props: { alt: "" },
		});
		expect(html).toContain('alt=""');
		expect(diagnostics).toEqual([]);
	});

	it("swaps to darkSrc in dark mode and in Outlook.com, and hides the dark image from classic Outlook", async () => {
		const { html } = await render(ContentImg, {
			props: { darkSrc: "https://example.com/dark.png", width: 120 },
		});
		const body = bodyOf(html);
		expect(body).toMatch(
			/^<div class="svelte-\w+" style="color: #1a1a1a;"><img class="light-image svelte-\w+" src="https:\/\/example\.com\/logo\.png\?v=1&amp;size=2" alt="Acme" width="120" style="[^"]*display: block; width: 120px;"> <!--\[if !mso\]><!--><img class="dark-image svelte-\w+" src="https:\/\/example\.com\/dark\.png" alt="Acme" width="120" style="[^"]*display: none; width: 120px;"><!--<!\[endif\]--><\/div>$/,
		);
		const [dark, outlook] = stylesOf(html);
		expect(dark).toMatch(
			/@media \(prefers-color-scheme:dark\)\{\.light-image\.svelte-\w+\{display:none!important\}\.dark-image\.svelte-\w+\{display:block!important\} \}$/,
		);
		expect(outlook).toMatch(
			/^\[data-ogsc\] \.light-image\.svelte-\w+\{display:none!important\}\[data-ogsc\] \.dark-image\.svelte-\w+\{display:block!important\}$/,
		);
	});

	it("shows only the light image in light-only mode", async () => {
		const { html } = await render(ContentImg, {
			props: { darkSrc: "https://example.com/dark.png" },
			colorScheme: "light-only",
		});
		expect(stylesOf(html)).toEqual([]);
		expect(html).toMatch(/dark\.png" alt="Acme" style="[^"]*display: none;"/);
	});
});

describe("Preview", () => {
	it("pads short text to 200 units with the zero-width set and leaves it out of plain text", async () => {
		const { html, text } = await render(ContentPreview, {
			props: { text: "Hi & <you>" },
			plainText: true,
		});
		expect(previewOf(html)).toBe(`Hi &amp; &lt;you>${PADDING.repeat(190)}`);
		expect(html).not.toMatch(/[\u200E\u200F]/);
		expect(html).toContain(
			'style="opacity: 0; max-width: 0; max-height: 0; font-size: 1px; line-height: 1px; display: none; overflow: hidden; mso-hide: all;"',
		);
		expect(text).toBe("Body copy");
	});

	it("pads empty text fully and cuts long text at 200 characters without splitting an emoji", async () => {
		const empty = await render(ContentPreview, { props: { text: "" } });
		expect(previewOf(empty.html)).toBe(PADDING.repeat(200));

		const long = await render(ContentPreview, {
			props: { text: `${"a".repeat(199)}😀tail` },
		});
		expect(previewOf(long.html)).toBe(`${"a".repeat(199)}😀`);
	});

	it("keeps the padding when the email is minified", async () => {
		const { html } = await render(ContentPreview, {
			props: { text: "Hi" },
			minify: true,
		});
		expect(html).toContain(`Hi${PADDING.repeat(198)}</div>`);
	});
});

describe("Font", () => {
	it("writes @font-face with mso-font-alt and inlines the web font with its fallback stack", async () => {
		const { html } = await render(ContentFont, {
			props: {
				webFont: { url: "https://fonts.example/inter.woff2", format: "woff2" },
			},
		});
		expect(stylesOf(html)).toEqual([
			'@font-face{font-family:Inter;font-style:normal;font-weight:600;src:url(https://fonts.example/inter.woff2)format("woff2");mso-font-alt:"Arial"}',
		]);
		expect(bodyOf(html)).toContain(
			"font-family: Inter,Arial,Helvetica,sans-serif;",
		);
	});

	it("uses an installed font without a src", async () => {
		const { html } = await render(ContentFont);
		expect(stylesOf(html)[0]).toBe(
			'@font-face{font-family:Inter;font-style:normal;font-weight:600;mso-font-alt:"Arial"}',
		);
	});
});

describe("Raw", () => {
	it("keeps merge tags, quotes, ampersands and markup byte for byte", async () => {
		const markup = `{{ name }} {% if a < b and c == "d" %}&amp; & 'q' <b>x</b>{% endif %} *|FNAME|* %%unsubscribe%%`;
		const { html, text } = await render(ContentRaw, {
			props: { html: markup },
			plainText: true,
		});
		expect(bodyOf(html)).toContain(`</p> ${markup} <p`);
		expect(html).not.toMatch(/<!--[0-9a-z]{1,7}-->/);
		expect(text).toBe(
			`Before\n{{ name }} {% if a < b and c == "d" %}& & 'q' x{% endif %} *|FNAME|* %%unsubscribe%%\nAfter`,
		);
	});

	it("keeps the bytes when minified", async () => {
		const markup = `{{ greeting | default: "Hi & welcome" }}`;
		const { html } = await render(ContentRaw, {
			props: { html: markup },
			minify: true,
		});
		expect(html).toContain(markup);
	});

	it("writes nothing for an empty string", async () => {
		const { html } = await render(ContentRaw, { props: { html: "" } });
		expect(bodyOf(html)).toMatch(/<\/p> {2}<p/);
	});
});

describe("CodeBlock", () => {
	it("compiles every library component without the experimental async option", async () => {
		const folder = new URL("../../src/svelte/", import.meta.url);
		const files = (await readdir(folder)).filter((file) =>
			file.endsWith(".svelte"),
		);
		for (const file of files) {
			const source = await Bun.file(new URL(file, folder)).text();
			expect(() =>
				compile(source, { filename: file, generate: "server" }),
			).not.toThrow();
		}
	});

	it("inlines light token colours, writes dark and Outlook.com rules, and keeps whitespace", async () => {
		const { html, diagnostics } = await render(ContentCode, {
			props: { code: "const a = 'x';\n\tif (a) {}" },
		});
		const body = bodyOf(html);
		expect(body).toStartWith(
			'<pre class="code-block-fffffe-24292e" style="color: #24292e; white-space: pre-wrap; word-break: break-word; background-color: #fffffe;',
		);
		expect(body).toContain(
			'<span class="code-d73a49-f97583" style="color: #d73a49;">const</span><span class="code-24292e-e1e4e8" style="color: #24292e;">\xa0\u200D\u200B</span>',
		);
		expect(body).toContain(
			`<br><span class="code-24292e-e1e4e8" style="color: #24292e;">${"\xa0\u200D\u200B".repeat(4)}</span>`,
		);
		expect(body.match(/<br>/g)).toHaveLength(2);
		expect(body).not.toContain("\t");

		const [dark, outlook] = stylesOf(html);
		expect(dark).toContain(
			".code-block-fffffe-24292e{color:#e1e4e8!important;background-color:#24292e!important}",
		);
		expect(dark).toContain(".code-d73a49-f97583{color:#f97583!important}");
		expect(outlook).toContain(
			"[data-ogsb] .code-block-fffffe-24292e{background-color:#24292e!important}",
		);
		expect(outlook).toContain(
			"[data-ogsc] .code-d73a49-f97583{color:#f97583!important}",
		);
		expect(diagnostics).toEqual([]);
	});

	it("preserves copyable source and indentation in plain text without changing the highlighted HTML", async () => {
		const code =
			'\tconst query = {\n  label: "<a>  &amp; 👩‍💻",\n\n\n  maxKm: 5\n};';
		for (const minify of [false, true]) {
			const options = { props: { code }, minify };
			const htmlOnly = await render(ContentCodeMessage, options);
			const { html, text } = await render(ContentCodeMessage, {
				...options,
				plainText: true,
			});
			expect(text).toBe(`Try this 👩‍💻\n\n${code}\n\nrun()\n\nEnd`);
			expect(html).toBe(htmlOnly.html);
			expect(html).not.toContain("data-mailemon-code");
		}
	});

	it("escapes markup in code and keeps one line for an empty string", async () => {
		const markup = await render(ContentCode, {
			props: { code: "<b>&</b>", lang: "html" },
		});
		expect(bodyOf(markup.html)).toContain("&lt;");
		expect(bodyOf(markup.html)).not.toContain("<b>");

		const empty = await render(ContentCode, { props: { code: "" } });
		expect(bodyOf(empty.html)).toBe(
			`<pre class="code-block-fffffe-24292e" style="${/<pre class="[^"]+" style="([^"]+)"/.exec(empty.html)?.[1] ?? ""}"><code><br></code></pre>`,
		);
	});
});
