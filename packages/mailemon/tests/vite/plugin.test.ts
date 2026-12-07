import { describe, expect, it } from "bun:test";

import { injectCssOption, isEmailTemplate } from "../../src/vite/index.ts";
import { folderPattern } from "../../src/vite/inject.ts";

describe("injectCssOption", () => {
	it("adds svelte:options at the end so line numbers stay the same", () => {
		expect(injectCssOption("<p>x</p>")).toBe(
			'<p>x</p>\n<svelte:options css="injected" />\n',
		);
	});

	it("adds the css option to existing svelte:options", () => {
		expect(injectCssOption("<svelte:options runes={true} />")).toBe(
			'<svelte:options css="injected" runes={true} />',
		);
	});

	it("keeps a css option the template already sets", () => {
		const code = '<svelte:options css="external" />';
		expect(injectCssOption(code)).toBe(code);
	});
});

describe("isEmailTemplate", () => {
	it("matches Svelte files inside an emails folder only", () => {
		expect(isEmailTemplate("/app/src/lib/emails/welcome.svelte")).toBe(true);
		expect(isEmailTemplate("C:\\app\\emails\\welcome.svelte")).toBe(true);
		expect(isEmailTemplate("/app/src/routes/+page.svelte")).toBe(false);
		expect(isEmailTemplate("/app/src/lib/emails/style.css")).toBe(false);
	});

	it("uses a custom pattern when one is given", () => {
		expect(isEmailTemplate("/app/mail/welcome.svelte", /\/mail\//)).toBe(true);
	});
});

describe("folderPattern", () => {
	it("matches files inside the folder and not in folders that share its name", () => {
		expect(
			folderPattern("C:\\app\\mail\\").test("C:/app/mail/welcome.svelte"),
		).toBe(true);
		expect(folderPattern("/app/mail").test("/app/mail/welcome.svelte")).toBe(
			true,
		);
		expect(folderPattern("/app/mail").test("/app/mailbox/welcome.svelte")).toBe(
			false,
		);
	});
});
