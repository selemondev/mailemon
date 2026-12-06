import { describe, expect, it } from "bun:test";

import Body from "../../src/svelte/Body.svelte";
import Container from "../../src/svelte/Container.svelte";
import { render } from "../../src/svelte/render.ts";
import Spacer from "../../src/svelte/Spacer.svelte";
import LayoutColumns from "../fixtures/LayoutColumns.svelte";
import LayoutDefaults from "../fixtures/LayoutDefaults.svelte";
import LayoutEmail from "../fixtures/LayoutEmail.svelte";
import LayoutThemed from "../fixtures/LayoutThemed.svelte";

const SVELTE_HTML_HASH = /<!--[a-z0-9]+-->/g;

const INLINE_COLUMN =
	/<div style="vertical-align: top; width: 100%; font-size: medium; display: inline-block; max-width: (\d+)px;"><p>([^<]+)<\/p>/g;

describe("Body", () => {
	it("puts the page background, ink and font on the wrapper cell and lang and dir on the article inside it", async () => {
		const { html } = await render(LayoutEmail);
		expect(html.slice(html.indexOf("</span>") + 7)).toStartWith(
			'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tbody><tr><td style="color: #1a1a1a; background-color: #f4f4f5; font-family: -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;"><div role="article" aria-roledescription="email" aria-label="Bienvenue" lang="fr" dir="ltr">',
		);
	});

	it("defaults to English left to right and writes no label when none is given", async () => {
		const { html } = await render(Body, { props: { dir: "rtl" } });
		expect(html).toContain(
			'<div role="article" aria-roledescription="email" lang="en" dir="rtl"></div>',
		);
	});

	it("takes its colours from the theme tokens in light, dark and Outlook dark mode", async () => {
		const { html } = await render(LayoutThemed);
		expect(html).toContain('style="color: #222; background-color: #eee;');
		expect(html).toContain(
			'style="background-color: #fafafa; width: 100%; max-width: 600px;"',
		);
		expect(html).toMatch(
			/\.page\.svelte-[a-z0-9]+\{color:#ededed!important;background-color:#101010!important\}/,
		);
		expect(html).toMatch(
			/\.container\.svelte-[a-z0-9]+\{background-color:#1c1c1c!important\}/,
		);
		expect(html).toMatch(
			/\[data-ogsb\] \.page\.svelte-[a-z0-9]+\{background-color:#101010!important\}/,
		);
	});
});

describe("Container", () => {
	it("centres a fluid table with a max width, a fixed-width Outlook table around it and padding on the cell", async () => {
		const html = (await render(LayoutEmail)).html.replace(SVELTE_HTML_HASH, "");
		expect(html).toContain(
			'<!--[if mso]><table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="width:600px;"><tr><td><![endif]--> <table role="presentation" align="center" width="100%" style="background-color: #fffffe; width: 100%; max-width: 600px;" cellpadding="0" cellspacing="0" border="0"><tbody><tr><td style="padding: 24px 32px;">',
		);
		expect(html).toContain(
			"</table> <!--[if mso]></td></tr></table><![endif]-->",
		);
	});

	it("uses the same width for max-width and the Outlook table", async () => {
		const { html } = await render(Container, {
			props: { width: 480, style: "border: 1px solid #ddd" },
		});
		expect(html).toContain('style="width:480px;"><tr><td><![endif]-->');
		expect(html).toContain(
			'style="background-color: #fffffe; width: 100%; border: 1px solid #ddd; max-width: 480px;"',
		);
		expect(html).toContain("<tbody><tr><td></td></tr></tbody>");
	});
});

describe("Section, Row and Column", () => {
	it("renders a full-width table with padding on its cell", async () => {
		const { html } = await render(LayoutEmail);
		expect(html).toContain(
			'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tbody><tr><td style="padding: 16px;"><p>Bonjour</p></td></tr></tbody></table>',
		);
	});

	it("renders a Row as a one-row table and a Column outside Columns as a plain cell", async () => {
		const { html } = await render(LayoutEmail);
		expect(html).toContain(
			'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tbody><tr><td style="width: 50%;"><p>Cellule</p></td></tr></tbody></table>',
		);
	});
});

describe("Columns", () => {
	it("renders two inline-block columns inside an Outlook ghost table that shares the width minus the gap", async () => {
		const html = (await render(LayoutEmail)).html.replace(SVELTE_HTML_HASH, "");
		const columns = Array.from(html.matchAll(INLINE_COLUMN), (match) => [
			match[1],
			match[2],
		]);
		expect(columns).toEqual([
			["260", "Gauche"],
			["260", "Droite"],
		]);
		expect(html).toContain(
			'<td style="font-size: 0;"><!--[if mso]><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:536px;"><tr><![endif]--><!--[if mso]><td style="width:260px;" valign="top"><![endif]-->',
		);
		expect(html).toContain(
			'<!--[if mso]><td style="width:16px;"></td><td style="width:260px;" valign="top"><![endif]--> <!--[if !mso]><!--><div style="display: inline-block; width: 16px;"></div><!--<![endif]-->',
		);
		expect(html).toContain(
			"<!--[if mso]></td><![endif]--><!--[if mso]></tr></table><![endif]--></td>",
		);
		expect(html.match(/<!--\[if mso\]><\/td><!\[endif\]-->/g)?.length).toBe(2);
	});

	it("uses the given widths in order with no gap markup when the gap is 0", async () => {
		const { html } = await render(LayoutColumns, {
			props: { layout: { widths: [200, 400] }, items: ["Image", "Copy"] },
		});
		expect(
			Array.from(html.matchAll(INLINE_COLUMN), (match) => match[1]),
		).toEqual(["200", "400"]);
		expect(html).toContain('style="width:600px;"><tr><![endif]-->');
		expect(html).toContain('<td style="width:200px;" valign="top">');
		expect(html).toContain('<td style="width:400px;" valign="top">');
		expect(html).not.toContain("[if !mso]");
	});

	it("splits the width into equal whole-pixel columns", async () => {
		const { html } = await render(LayoutColumns, {
			props: {
				layout: { columns: 3, gap: 10 },
				items: ["One", "Two", "Three"],
			},
		});
		expect(
			Array.from(html.matchAll(INLINE_COLUMN), (match) => match[1]),
		).toEqual(["193", "193", "193"]);
		expect(html.match(/<td style="width:10px;"><\/td>/g)?.length).toBe(2);
		expect(html).toContain('style="width:599px;"><tr><![endif]-->');
	});

	it("renders a single column at the full width", async () => {
		const { html } = await render(LayoutColumns, {
			props: { layout: { columns: 1, gap: 20 }, items: ["Only"] },
		});
		expect(
			Array.from(html.matchAll(INLINE_COLUMN), (match) => match[1]),
		).toEqual(["600"]);
		expect(html).not.toContain("width:20px");
	});

	it("renders a Row and Column nested inside a column as plain table cells", async () => {
		const { html } = await render(LayoutColumns, {
			props: { layout: {}, items: ["A", "B"], nested: true },
		});
		expect(
			Array.from(html.matchAll(INLINE_COLUMN), (match) => match[2]),
		).toEqual(["A", "B"]);
		expect(html).toContain(
			'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tbody><tr><td><p>Inner A</p></td></tr></tbody></table>',
		);
	});

	it("rejects more Column children than columns", async () => {
		const rendering = render(LayoutColumns, {
			props: { layout: { columns: 2 }, items: ["A", "B", "C"] },
		});
		await expect(rendering).rejects.toThrow(
			"Columns has 2 columns, but column 3 was rendered inside it.",
		);
	});

	it("rejects a column count below 1, empty widths and columns with no width", async () => {
		const zero = render(LayoutColumns, {
			props: { layout: { columns: 0 }, items: [] },
		});
		await expect(zero).rejects.toThrow(
			"Columns needs a whole number of columns of 1 or more, got 0.",
		);
		const empty = render(LayoutColumns, {
			props: { layout: { widths: [] }, items: [] },
		});
		await expect(empty).rejects.toThrow(
			"Columns needs every column wider than 0 pixels, got none.",
		);
		const narrow = render(LayoutColumns, {
			props: { layout: { columns: 2, width: 20, gap: 40 }, items: [] },
		});
		await expect(narrow).rejects.toThrow(
			"Columns needs every column wider than 0 pixels, got -10, -10.",
		);
	});
});

describe("Spacer", () => {
	it("renders a hidden cell with a fixed height that Outlook keeps exact", async () => {
		const { html } = await render(Spacer);
		expect(html.slice(html.indexOf("</span>") + 7)).toStartWith(
			'<table role="presentation" width="100%" data-skip-in-text="" cellpadding="0" cellspacing="0" border="0"><tbody><tr><td aria-hidden="true" height="16" style="height: 16px; font-size: 0; line-height: 0; mso-line-height-rule: exactly;">',
		);
	});

	it("uses the given height and stays out of the plain text", async () => {
		const { html, text } = await render(LayoutEmail, { plainText: true });
		expect(html).toContain(
			'<td aria-hidden="true" height="24" style="height: 24px;',
		);
		expect(text).toBe("Bonjour\n\nGauche\n\nDroite\n\nCellule");
	});
});

describe("layout tables", () => {
	it("give every table role=presentation, including the Outlook-only ones", async () => {
		const { html } = await render(LayoutEmail);
		const tables = html.match(/<table[^>]*>/g) ?? [];
		expect(tables.length).toBe(8);
		for (const table of tables) expect(table).toContain('role="presentation"');
	});

	it("takes lang and dir from the render options when Body sets none", async () => {
		const { html } = await render(LayoutDefaults, { lang: "sw", dir: "rtl" });
		expect(html).toContain('<html lang="sw" dir="rtl" ');
		expect(html).toContain(
			'<div role="article" aria-roledescription="email" lang="sw" dir="rtl">',
		);
	});
});
