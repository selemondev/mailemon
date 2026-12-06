import { describe, expect, it } from "bun:test";

import { check } from "mailemon/check";
import { render } from "mailemon/svelte";

import { formatMoney } from "../emails/_shared.ts";
import Invoice, {
	previewProps as invoiceProps,
} from "../emails/invoice.svelte";
import MagicLink, {
	previewProps as magicLinkProps,
} from "../emails/magic-link.svelte";
import PasswordReset, {
	previewProps as passwordResetProps,
} from "../emails/password-reset.svelte";
import Receipt, {
	previewProps as receiptProps,
} from "../emails/receipt.svelte";
import TwoFactorCode, {
	previewProps as twoFactorCodeProps,
} from "../emails/two-factor-code.svelte";
import Welcome, {
	previewProps as welcomeProps,
} from "../emails/welcome.svelte";

const SIZE_LIMIT = 51_200;

const templates = [
	{ name: "welcome", component: Welcome, props: welcomeProps },
	{ name: "magic-link", component: MagicLink, props: magicLinkProps },
	{
		name: "password-reset",
		component: PasswordReset,
		props: passwordResetProps,
	},
	{
		name: "two-factor-code",
		component: TwoFactorCode,
		props: twoFactorCodeProps,
	},
	{ name: "receipt", component: Receipt, props: receiptProps },
	{ name: "invoice", component: Invoice, props: invoiceProps },
];

const colorSchemes = ["designed", "light-only", "auto"] as const;

describe("starter templates", () => {
	for (const template of templates) {
		for (const colorScheme of colorSchemes) {
			it(`${template.name} in ${colorScheme} mode has no check errors and fits the size limit when minified`, async () => {
				const result = await render(template.component, {
					props: template.props,
					colorScheme,
					minify: true,
				});
				const errors = [...result.diagnostics, ...check(result.html)].filter(
					(diagnostic) => diagnostic.severity === "error",
				);
				expect(errors).toEqual([]);
				expect(result.size.bytes).toBeLessThan(SIZE_LIMIT);
			});
		}
	}

	it("shows the logo image with its dark variant in place of the wordmark", async () => {
		const result = await render(Welcome, {
			props: {
				...welcomeProps,
				brand: {
					...welcomeProps.brand,
					logo: {
						src: "https://example.com/logo.png",
						darkSrc: "https://example.com/logo-dark.png",
						width: 96,
						height: 24,
					},
				},
			},
		});
		expect(result.html).toContain('src="https://example.com/logo.png"');
		expect(result.html).toContain('src="https://example.com/logo-dark.png"');
		expect(result.html).not.toContain(">Acme</p>");
	});
});

describe("formatMoney", () => {
	it("reads amounts in minor units of each currency", () => {
		expect(formatMoney(5757, "USD", "en-US")).toBe("$57.57");
		expect(formatMoney(169642, "EUR", "en-US")).toBe("€1,696.42");
		expect(formatMoney(1500, "JPY", "en-US")).toBe("¥1,500");
	});
});
