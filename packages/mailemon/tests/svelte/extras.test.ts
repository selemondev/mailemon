import { describe, expect, it } from "bun:test";

import { render } from "../../src/index.ts";
import ContentExtras from "../fixtures/ContentExtras.svelte";
import ContentUrls from "../fixtures/ContentUrls.svelte";

describe("CodeInline and Markdown", () => {
	it("inline the code and Markdown styles", async () => {
		const { html } = await render(ContentExtras);
		expect(html).toMatch(
			/<code style="[^"]*background-color: #f1f1f3;[^"]*">bunx mailemon dev<\/code>/,
		);
		expect(html).toMatch(
			/<h2 style="[^"]*font-size: 24px;[^"]*">Changelog<\/h2>/,
		);
		expect(html).toMatch(
			/<a href="https:\/\/example\.com\/docs" style="color: #0b5cff;/,
		);
		expect(html).toMatch(
			/<blockquote style="[^"]*border-left: 3px solid #e5e5e5;/,
		);
	});

	it("write Markdown lists with markers in the plain text", async () => {
		const { text } = await render(ContentExtras, { plainText: true });
		expect(text).toContain("- Added dark mode");
		expect(text).toContain("- See the docs (https://example.com/docs)");
	});
});

describe("Plaintext and NotPlaintext", () => {
	it("send each wrapped block to one output only", async () => {
		const { html, text } = await render(ContentExtras, { plainText: true });
		expect(html).not.toContain("View this email online");
		expect(text).toContain("View this email online: https://example.com/view");
		expect(html).toContain("Decorative line for HTML only");
		expect(text).not.toContain("Decorative line");
	});

	it("leave no wrapper attributes in the HTML", async () => {
		const { html } = await render(ContentExtras);
		expect(html).not.toContain("data-mailemon");
		expect(html).not.toContain("View this email online");
	});
});

describe("WithUrl", () => {
	it("adds the base to relative paths and the parameters to every page and image URL", async () => {
		const { html } = await render(ContentExtras);
		expect(html).toContain(
			'src="https://cdn.example.com/images/hero.png?utm_source=email&amp;utm_campaign=welcome"',
		);
		expect(html).toContain(
			'href="https://example.com/shop?ref=1&amp;utm_source=email&amp;utm_campaign=welcome#top"',
		);
		expect(html).toContain('href="mailto:help@example.com"');
		expect(html).toContain('href="{{ unsubscribe_url }}"');
		expect(html).not.toContain("data-base");
	});

	it("keeps the Outlook, HTML and plain-text button destinations in sync", async () => {
		const { html, text } = await render(ContentUrls, { plainText: true });
		const url =
			"https://cdn.example.com/sessions/night?group=public&amp;utm_source=email#reserve";
		expect(html.match(/<v:roundrect[^>]* href="([^"]+)"/)?.[1]).toBe(url);
		expect(html).toContain(`<a href="${url}"`);
		expect(text).toContain(`Reserve (${url.replace("&amp;", "&")})`);
		expect(html).toContain(
			'<v:roundrect href="https://cdn.example.com/book?utm_source=email#now">',
		);
	});

	it("rewrites every srcset entry, keeps anchors and lets the inner scope win", async () => {
		const { html } = await render(ContentUrls);
		expect(html).toContain(
			'srcset="https://cdn.example.com/a.png?utm_source=email 1x, https://cdn.example.com/b.png?utm_source=email 2x"',
		);
		expect(html).toContain(
			'href="https://example.com/inner?utm_campaign=inner"',
		);
		expect(html).toContain('href="#section"');
		expect(html).toContain(
			'src="https://images.example.com/full.png?utm_source=email"',
		);
	});
});
