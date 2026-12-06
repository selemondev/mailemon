import { describe, expect, it } from "bun:test";

import { render } from "../../src/svelte/render.ts";
import ButtonEmail from "../fixtures/ButtonEmail.svelte";

const hair = (count: number): string => "&#8202;".repeat(count);

describe("Button", () => {
	it("pads Outlook with hair spaces and raises the text by the vertical padding in points", async () => {
		const { html, diagnostics } = await render(ButtonEmail);
		expect(html).toContain("padding: 12px 20px;");
		expect(html).toContain("mso-padding-alt: 0px;");
		expect(html).toContain(
			`<!--[if mso]><i style="mso-font-width:500%;mso-text-raise:18pt" hidden>${hair(2)}</i><![endif]-->`,
		);
		expect(html).toContain(
			`<!--[if mso]><i style="mso-font-width:500%" hidden>${hair(2)}&#8203;</i><![endif]-->`,
		);
		expect(html).toContain("mso-text-raise: 9pt;");
		expect(html).not.toContain("v:roundrect");
		expect(diagnostics).toEqual([]);
	});

	it("adds hair spaces beyond the 500% font width cap and scales the last width", async () => {
		const { html } = await render(ButtonEmail, {
			props: { paddingX: 33, paddingY: 4 },
		});
		expect(html).toContain(
			`<i style="mso-font-width:412.5%;mso-text-raise:6pt" hidden>${hair(4)}</i>`,
		);
		expect(html).toContain(
			`<i style="mso-font-width:412.5%" hidden>${hair(4)}&#8203;</i>`,
		);
	});

	it("writes no hair spaces for zero padding", async () => {
		const { html } = await render(ButtonEmail, {
			props: { paddingX: 0, paddingY: 0 },
		});
		expect(html).toContain(
			'<i style="mso-font-width:0%;mso-text-raise:0pt" hidden></i>',
		);
		expect(html).toContain('<i style="mso-font-width:0%" hidden>&#8203;</i>');
	});

	it("writes a clickable VML roundrect with an escaped href and hides the HTML link from Outlook", async () => {
		const { html } = await render(ButtonEmail, {
			props: {
				href: 'https://example.com/?a=1&b="2"',
				width: 200,
				height: 40,
				radius: 8,
			},
		});
		expect(html).toContain(
			'<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="https://example.com/?a=1&amp;b=&quot;2&quot;" style="height:40px;v-text-anchor:middle;width:200px;" arcsize="20%" stroke="f" fillcolor="#2563eb"><w:anchorlock></w:anchorlock><center style="color:#fffffe;font-family:sans-serif;font-size:16px;font-weight:bold;">Start</center></v:roundrect><![endif]-->',
		);
		expect(html).toMatch(
			/<!--\[if !mso\]><!--><a href="https:\/\/example\.com\/\?a=1&amp;b=&quot;2&quot;"[^>]*>(?:(?!mso-font-width).)*<\/a><!--<!\[endif\]-->/,
		);
	});

	it("caps the arc at a pill shape", async () => {
		const { html } = await render(ButtonEmail, {
			props: { width: 160, height: 40, radius: 100 },
		});
		expect(html).toContain('arcsize="50%"');
	});

	it("uses the hair-space path when only one size is given", async () => {
		const { html } = await render(ButtonEmail, { props: { width: 200 } });
		expect(html).not.toContain("v:roundrect");
		expect(html).toContain("mso-font-width:500%");
	});

	it("writes dark rules for the link from the accent tokens", async () => {
		const { html } = await render(ButtonEmail);
		expect(html).toContain("color: #fffffe; background-color: #0b5cff;");
		expect(html).toMatch(
			/@media \(prefers-color-scheme:dark\)\{\.button\.svelte-[a-z0-9]+\{color:#101010!important;background-color:#7aa7ff!important\}/,
		);
		expect(html).toMatch(
			/\[data-ogsb\] \.button\.svelte-[a-z0-9]+\{background-color:#7aa7ff!important\}/,
		);
	});
});
