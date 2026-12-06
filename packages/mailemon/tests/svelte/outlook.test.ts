import { describe, expect, it } from "bun:test";

import { render } from "../../src/svelte/index.ts";
import OutlookEmail from "../fixtures/OutlookEmail.svelte";

describe("Outlook markup", () => {
	it("writes the Office namespaces, the Outlook head style and the 96 DPI settings", async () => {
		const { html } = await render(OutlookEmail);
		expect(html).toContain(
			'<html lang="en" dir="ltr" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">',
		);
		expect(html).toContain(
			'<!--[if mso]><style>td,th,div,p,a,h1,h2,h3,h4,h5,h6{font-family:"Segoe UI",sans-serif;mso-line-height-rule:exactly;}</style><![endif]-->',
		);
		expect(html).toContain(
			'<body><span style="display:none"><!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings>',
		);
	});

	it("inlines CSS inside Outlook-only content and wraps it in a conditional comment", async () => {
		const { html } = await render(OutlookEmail);
		expect(html).toMatch(
			/<!--\[if mso\]><p class="only-outlook"[^>]*style="color: #222; font-size: 16px;">Outlook copy<\/p><!\[endif\]-->/,
		);
		expect(html).toMatch(
			/<!--\[if !mso\]><!--><p class="modern"[^>]*style="color: #333;">Modern copy<\/p><!--<!\[endif\]-->/,
		);
		expect(html).not.toContain("mailemon-outlook");
		expect(html).not.toContain("mailemon-not-outlook");
		expect(html).not.toContain("<![endif]/-->");
	});

	it("writes a VML background that grows with its content, and an HTML background for other clients", async () => {
		const { html } = await render(OutlookEmail);
		expect(html).toContain(
			'<!--[if mso]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;"><v:fill type="frame" src="https://example.com/hero.png?a=1&amp;b=&quot;2&quot;" color="#123456"/><v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0"><![endif]-->',
		);
		expect(html).toContain("<!--[if mso]></v:textbox></v:rect><![endif]-->");
		expect(html).toContain("background-color: #123456");
		expect(html).toContain("width: 600px;");
	});

	it("gives the VML shape a fixed height when one is set", async () => {
		const { html } = await render(OutlookEmail);
		expect(html).toContain(
			'style="width:600px;height:200px;"><v:fill type="frame" src="https://example.com/band.png" color="#654321"/><v:textbox inset="0,0,0,0">',
		);
		expect(html).toContain("height: 200px;");
	});
});
