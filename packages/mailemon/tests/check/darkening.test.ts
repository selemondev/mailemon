import { describe, expect, it } from "bun:test";

import { hex, rgb } from "../../src/check/color.ts";
import {
	chromiumAlgorithmicDarkening,
	luminanceInversion,
	outlookPartialInvert,
} from "../../src/check/darkening.ts";

const WHITE = rgb(255, 255, 255);
const BLACK = rgb(0, 0, 0);

describe("Chromium algorithmic darkening", () => {
	it("turns a white background into the Material dark surface and black text into white", () => {
		expect(hex(chromiumAlgorithmicDarkening(WHITE, "background"))).toBe(
			"#121212",
		);
		expect(hex(chromiumAlgorithmicDarkening(BLACK, "text"))).toBe("#ffffff");
	});

	it("leaves light text and backgrounds at or below brightness 205 unchanged", () => {
		expect(hex(chromiumAlgorithmicDarkening(rgb(240, 240, 240), "text"))).toBe(
			"#f0f0f0",
		);
		expect(
			hex(chromiumAlgorithmicDarkening(rgb(200, 200, 200), "background")),
		).toBe("#c8c8c8");
	});

	it("keeps alpha", () => {
		expect(
			chromiumAlgorithmicDarkening({ ...WHITE, alpha: 0.5 }, "background")
				.alpha,
		).toBe(0.5);
	});
});

describe("luminance inversion", () => {
	it("swaps white and black", () => {
		expect(hex(luminanceInversion(WHITE))).toBe("#000000");
		expect(hex(luminanceInversion(BLACK))).toBe("#ffffff");
	});
});

describe("Outlook.com partial invert", () => {
	it("turns black on white into white on the #333333 pane, as Outlook.com does", () => {
		const result = outlookPartialInvert({ text: BLACK, background: WHITE });
		expect(result.text === null ? null : hex(result.text)).toBe("#ffffff");
		expect(result.background === null ? null : hex(result.background)).toBe(
			"#333333",
		);
	});

	it("leaves colours that already reach 4.5:1 alone", () => {
		expect(
			outlookPartialInvert({ text: WHITE, background: { ...BLACK, alpha: 0 } }),
		).toEqual({ text: null, background: null });
	});
});
