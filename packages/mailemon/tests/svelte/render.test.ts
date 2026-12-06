import { describe, expect, it } from "bun:test";

import { render } from "../../src/svelte/index.ts";
import Async from "../fixtures/Async.svelte";
import Empty from "../fixtures/Empty.svelte";
import Rows from "../fixtures/Rows.svelte";
import Themed from "../fixtures/Themed.svelte";
import Welcome from "../fixtures/Welcome.svelte";

describe("render", () => {
	it("inlines component styles, keeps each scope separate and strips Svelte output", async () => {
		const { html, diagnostics } = await render(Welcome, {
			props: { name: "Ada", items: ["one", "two"] },
		});
		expect(html).not.toMatch(/<!--(\[!?-?\d*|\]|)-->/);
		expect(html).not.toMatch(/<!--[a-z0-9]+-->/);
		expect(html).not.toMatch(/class="(title|item|wrap)[^"]*svelte-/);
		expect(html).toContain("<title>Welcome Ada</title>");
		expect(html).toContain('<p class="title" style="color: #111;">Hi Ada</p>');
		expect(html).toContain(
			'<p class="title" style="font-size: 24px;">Your account</p>',
		);
		expect(html).toContain(
			'<p class="item" style="margin: 0;">one</p><p class="item" style="margin: 0;">two</p>',
		);
		expect(html).toContain('href="https://example.com/start?a=1&amp;b=2"');
		expect(html).toContain("color: rgba(255,255,255,.9)");
		expect(diagnostics).toEqual([]);
	});

	it("keeps the scope class on elements that a media rule still targets", async () => {
		const { html } = await render(Welcome, { props: { name: "Ada" } });
		const scope =
			/\.button\.(svelte-[a-z0-9]+)\{background-color:#7aa7ff!important\}/.exec(
				html,
			)?.[1];
		expect(scope).toBeDefined();
		expect(html).toContain(`class="button ${scope}"`);
		expect(html).toContain("@media (prefers-color-scheme:dark){");
	});

	it("renders the else branch", async () => {
		const { html } = await render(Welcome, {
			props: { name: "Ada", showButton: false },
		});
		expect(html).toContain("No button");
		expect(html).not.toContain("<a ");
	});

	it("waits for await in a component", async () => {
		const { html } = await render(Async, {
			props: { load: async () => "Loaded" },
		});
		expect(html).toContain(
			'<p class="message" style="color: #222;">Loaded</p>',
		);
	});

	it("renders an empty template to a valid shell", async () => {
		const { html } = await render(Empty);
		expect(html).toMatch(
			/^<!DOCTYPE html><html lang="en" dir="ltr" [^>]*><head>.*<\/head><body><span style="display:none"><!--\[if mso\]>.*<!\[endif\]--><\/span><\/body><\/html>$/,
		);
	});

	it("renders 2,000 rows with every cell inlined", async () => {
		const rows = Array.from({ length: 2000 }, (_, index) => index);
		const { html } = await render(Rows, { props: { rows } });
		expect(html.match(/<td class="cell" style="padding: 4px;">/g)?.length).toBe(
			2000,
		);
	});

	it("resolves theme tokens from a component and writes scoped dark rules", async () => {
		const { html, diagnostics } = await render(Themed, {
			props: { name: "Ada" },
		});
		const scope =
			/\.greeting\.(svelte-[a-z0-9]+)\{color:#ededed!important\}/.exec(
				html,
			)?.[1];
		expect(scope).toBeDefined();
		expect(html).toContain(
			`<p class="greeting ${scope}" style="color: #1a1a1a;">Hi Ada</p>`,
		);
		expect(html).toContain(
			`[data-ogsb] .card.${scope}{background-color:#161616!important}`,
		);
		expect(html).not.toContain("var(");
		expect(diagnostics).toEqual([]);
	});
});
