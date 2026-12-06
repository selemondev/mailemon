import {
	afterAll,
	beforeAll,
	describe,
	expect,
	it,
	setSystemTime,
} from "bun:test";

import { check } from "../../src/check/index.ts";
import { render } from "../../src/svelte/index.ts";
import Welcome from "../fixtures/Welcome.svelte";

const email = (
	body: string,
	{ head = "<title>Receipt</title>", style = "" } = {},
): string =>
	`<!DOCTYPE html><html lang="en"><head>${head}${style === "" ? "" : `<style>${style}</style>`}</head><body><div lang="en" dir="ltr"><h1>Receipt</h1>${body}</div></body></html>`;

const find = (html: string, rule: string) =>
	check(html).filter((diagnostic) => diagnostic.rule === rule);

beforeAll(() => {
	setSystemTime(new Date("2026-12-06T12:00:00Z"));
});

afterAll(() => {
	setSystemTime();
});

describe("check", () => {
	it("reports nothing for a plain accessible email", () => {
		expect(check(email("<p>Thanks for your order.</p>"))).toEqual([]);
	});

	it("reports no errors for a rendered Svelte email", async () => {
		const { html } = await render(Welcome, {
			props: { name: "Ada", items: ["One", "Two"] },
		});
		expect(
			check(html).filter((diagnostic) => diagnostic.severity === "error"),
		).toEqual([]);
	});
});

describe("Gmail CSS syntax", () => {
	it.each([
		[".a:is(.b){color:red}", ":is()"],
		[".a:where(.b){color:red}", ":where()"],
		[".a:not(.b,.c){color:red}", ":not() with a selector list"],
		['[class~="b" i]{color:red}', "an attribute selector with a case flag"],
		["@media (width >= 500px){.a{color:red} }", "a range media query"],
		[".a{color:rgb(0 0 0 / 50%)}", "space-separated rgb()"],
		[".a{color:oklch(50% 0.1 20)}", "oklch()"],
		[".a{color:color-mix(in srgb, red, blue)}", "color-mix()"],
		["@media (max-width:600px){.a{color:red}}", "}} with no space"],
	])("drops the <style> block that holds %s", (css, syntax) => {
		const [diagnostic] = find(
			email("<p>Hi</p>", { style: css }),
			"gmail-css-syntax",
		);
		expect(diagnostic?.severity).toBe("error");
		expect(diagnostic?.message).toContain(`1 <style> block uses ${syntax}`);
		expect(diagnostic?.clients).toEqual([
			"gmail-web",
			"gmail-ios",
			"gmail-android",
		]);
	});

	it("drops a style attribute with a space-separated colour, in every Gmail app", () => {
		const [diagnostic] = find(
			email(
				'<p style="color: rgb(0 0 0)">Hi</p><p style="color: rgb(0 0 0)">Yo</p>',
			),
			"gmail-css-syntax",
		);
		expect(diagnostic?.message).toContain(
			"2 style attributes use space-separated rgb()",
		);
		expect(diagnostic?.clients).toContain("gmail-non-google-account");
	});

	it("accepts comma-separated colours, spaced braces and the same syntax inside comments", () => {
		const css =
			'/* :is( oklch( */ .a{color:rgb(0, 0, 0);font-family:"lab(x)"} @media (max-width:600px){.a{color:#111111} }';
		expect(
			find(email('<p class="a">Hi</p>', { style: css }), "gmail-css-syntax"),
		).toEqual([]);
	});

	it("reports an email Gmail clips", () => {
		const body = `<p>${"a".repeat(110_000)}</p>`;
		expect(find(email(body), "gmail-clip")[0]?.severity).toBe("error");
	});
});

describe("accessibility", () => {
	it("needs a non-empty <title>", () => {
		expect(
			find(email("<p>Hi</p>", { head: "" }), "document-title")[0]?.severity,
		).toBe("error");
		expect(
			find(email("<p>Hi</p>", { head: "<title> </title>" }), "document-title"),
		).toHaveLength(1);
	});

	it("needs exactly one <h1>", () => {
		const html = email("<h1>Second</h1>");
		expect(find(html, "single-h1")[0]?.message).toContain("2 <h1> elements");
		const none = email("<p>Hi</p>").replace("<h1>Receipt</h1>", "");
		expect(find(none, "single-h1")[0]?.message).toContain("no <h1>");
	});

	it("needs alt text on images that are the only content of a link", () => {
		const unnamed =
			'<a href="https://example.com"><img src="logo.png" alt=""></a>';
		expect(find(email(unnamed), "linked-image-alt")[0]?.severity).toBe("error");
		for (const named of [
			'<a href="https://example.com"><img src="logo.png" alt="Example home"></a>',
			'<a href="https://example.com" aria-label="Example home"><img src="logo.png" alt=""></a>',
			'<a href="https://example.com"><img src="logo.png" alt=""> Example home</a>',
		]) {
			expect(find(email(named), "linked-image-alt")).toEqual([]);
		}
	});

	it("needs lang and dir on each child of <body> that holds text, but not on hidden ones", () => {
		const html = email("<p>Hi</p>").replace(
			"</body>",
			'<div style="display:none">Preview text</div><table><tr><td>Footer</td></tr></table></body>',
		);
		expect(find(html, "body-lang-dir")[0]?.message).toContain(
			"1 child of <body>",
		);
	});
});

describe("language wrappers", () => {
	it("accepts a layout wrapper whose text sits inside an element with lang and dir", () => {
		const wrapped = email("").replace(
			"</body>",
			'<table><tr><td><div lang="en" dir="ltr"><p>Hi</p></div></td></tr></table></body>',
		);
		expect(find(wrapped, "body-lang-dir")).toEqual([]);
		const leaking = wrapped.replace("</td>", "<p>Outside</p></td>");
		expect(find(leaking, "body-lang-dir")).toHaveLength(1);
	});
});

describe("contrast", () => {
	it("fails light-mode text below 4.5:1 and allows 3:1 for large text", () => {
		const [diagnostic] = find(
			email('<p style="color:#999999">Muted</p>'),
			"contrast-light",
		);
		expect(diagnostic?.severity).toBe("error");
		expect(diagnostic?.message).toContain(
			'"Muted" 2.85:1 (#999999 on #ffffff)',
		);
		expect(
			find(
				email('<p style="color:#888888;font-size:24px">Large</p>'),
				"contrast-light",
			),
		).toEqual([]);
	});

	it("blends translucent text and backgrounds before measuring", () => {
		const html = email(
			'<table style="background-color:#0b5cff"><tr><td style="background-color:rgba(255,255,255,0.5)"><p style="color:rgba(255,255,255,0.9)">Faded</p></td></tr></table>',
		);
		expect(find(html, "contrast-light")[0]?.message).toContain('"Faded"');
	});

	it("skips text over background images and hidden text", () => {
		const html = email(
			'<div style="background-image:url(hero.png)"><p style="color:#eeeeee">Over image</p></div><div style="display:none"><p style="color:#eeeeee">Hidden</p></div>',
		);
		expect(find(html, "contrast-light")).toEqual([]);
	});

	it("measures the email's own dark theme", () => {
		const dark =
			"@media (prefers-color-scheme: dark){.card{background-color:#222222 !important}}";
		const body =
			'<div class="card" style="background-color:#fafafa"><p style="color:#333333">Total</p></div>';
		const [diagnostic] = find(email(body, { style: dark }), "contrast-dark");
		expect(diagnostic?.severity).toBe("warning");
		expect(diagnostic?.message).toContain(
			'"Total" 1.26:1 (#333333 on #222222)',
		);
		expect(diagnostic?.clients).toContain("apple-mail-ios");
		const fixed = dark.replace("}}", "}.card p{color:#eeeeee !important}}");
		expect(find(email(body, { style: fixed }), "contrast-dark")).toEqual([]);
	});

	it("simulates Gmail Android darkening dark text on a mid-grey background it leaves alone", () => {
		const body =
			'<div style="background-color:#c8c8c8"><p style="color:#111111">Code</p></div>';
		const [diagnostic] = find(email(body), "contrast-chromium-darkening");
		expect(diagnostic?.message).toContain('"Code" 1.67:1 (#ffffff on #c8c8c8)');
		expect(diagnostic?.clients).toEqual([
			"gmail-android",
			"gmail-non-google-account",
		]);
		const lightOnly = email(body, {
			head: '<title>Receipt</title><meta name="color-scheme" content="light only">',
		});
		expect(find(lightOnly, "contrast-chromium-darkening")[0]?.clients).toEqual([
			"gmail-non-google-account",
		]);
		expect(
			find(
				email(
					'<div style="background-color:#ffffff"><p style="color:#111111">Code</p></div>',
				),
				"contrast-chromium-darkening",
			),
		).toEqual([]);
	});

	it("simulates the Gmail iOS luminance inversion", () => {
		const body =
			'<div style="background-color:#330000"><p style="color:#009900">Paid</p></div>';
		expect(
			find(email(body), "contrast-luminance-inversion")[0]?.clients,
		).toEqual(["gmail-ios", "gmail-non-google-account"]);
		expect(
			find(
				email(
					'<div style="background-color:#330000"><p style="color:#ffffff">Paid</p></div>',
				),
				"contrast-luminance-inversion",
			),
		).toEqual([]);
	});

	it("simulates Outlook.com, where a [data-ogsc] rule overrides text Outlook did not recolour", () => {
		const body =
			'<table style="background-color:#0b5cff"><tr><td><p class="note" style="color:#ffffff">Due today</p></td></tr></table>';
		const hook = "[data-ogsc] .note{color:#222222 !important}";
		const [diagnostic] = find(
			email(body, { style: hook }),
			"contrast-outlook-partial-invert",
		);
		expect(diagnostic?.message).toContain('"Due today"');
		expect(diagnostic?.clients).toEqual(["outlook-web"]);
		expect(find(email(body), "contrast-outlook-partial-invert")).toEqual([]);
	});
});

describe("caniemail support", () => {
	it("names the clients that lack a feature and flags results older than 2 years", () => {
		const [diagnostic] = find(
			email('<div style="display:flex"><p>Hi</p></div>'),
			"caniemail/css-display-flex",
		);
		expect(diagnostic?.severity).toBe("warning");
		expect(diagnostic?.clients).toEqual([
			"gmail-non-google-account",
			"outlook-windows-classic",
		]);
		expect(diagnostic?.testedAt).toBe("2021-11-02");
		expect(diagnostic?.message).toContain("more than 2 years ago");
	});

	it("gives a recent test date without the stale flag", () => {
		const [diagnostic] = find(
			email("<p>Hi</p>", { style: ".a{animation:spin 1s}" }),
			"caniemail/css-animation",
		);
		expect(diagnostic?.message).toContain(
			"caniemail tested this on 2026-04-07:",
		);
		expect(diagnostic?.message).not.toContain("more than");
	});

	it("leaves classic Outlook out for content it never renders", () => {
		const hidden =
			'<!--[if !mso]><!--><div style="border-radius:4px">Hi</div><!--<![endif]-->';
		expect(find(email(hidden), "caniemail/css-border-radius")).toEqual([]);
		const shown = '<div style="border-radius:4px">Hi</div>';
		expect(
			find(email(shown), "caniemail/css-border-radius")[0]?.clients,
		).toEqual(["outlook-windows-classic"]);
	});

	it("detects HTML elements, image formats, selectors and at-rules", () => {
		const html = email(
			'<svg></svg><img src="a.webp" alt="A"><img src="data:image/png;base64,AAAA" alt="B"><p class="a">Hi</p>',
			{
				style:
					".a:first-child{color:#111111} @supports (display:grid){.a{color:#111111} }",
			},
		);
		const rules = check(html).map((diagnostic) => diagnostic.rule);
		expect(rules).toEqual(
			expect.arrayContaining([
				"caniemail/html-svg",
				"caniemail/image-webp",
				"caniemail/image-base64",
				"caniemail/css-pseudo-class-first-child",
				"caniemail/css-at-supports",
			]),
		);
	});

	it("skips features every client supports", () => {
		expect(
			check(
				email('<p style="color:#111111;font-size:16px;padding:8px">Hi</p>'),
			).filter((diagnostic) => diagnostic.rule.startsWith("caniemail/")),
		).toEqual([]);
	});
});
