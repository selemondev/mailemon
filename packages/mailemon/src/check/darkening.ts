import {
	chromiumLab,
	colorConvertLab,
	contrastRatio,
	perceivedBrightness,
	rgb,
} from "./color.js";
import type { Rgba } from "./color.js";

export type PaintRole = "text" | "background";

const CHROMIUM_TEXT_THRESHOLD = 150;
const CHROMIUM_BACKGROUND_THRESHOLD = 205;
const CHROMIUM_GRAY_CEILING = 32;
const CHROMIUM_GRAY_FLOOR = 18;
const CHANNEL_TOLERANCE = 0.5;

const darkenGray = (color: Rgba): Rgba => {
	const isGray =
		Math.abs(color.r - color.g) < CHANNEL_TOLERANCE &&
		Math.abs(color.r - color.b) < CHANNEL_TOLERANCE;
	return isGray &&
		color.r < CHROMIUM_GRAY_CEILING &&
		color.r > CHROMIUM_GRAY_FLOOR
		? {
				...rgb(CHROMIUM_GRAY_FLOOR, CHROMIUM_GRAY_FLOOR, CHROMIUM_GRAY_FLOOR),
				alpha: color.alpha,
			}
		: color;
};

/** Gmail Android: Chromium algorithmic darkening with Blink's default thresholds (dark_mode_settings_builder.cc, dark_mode_color_classifier.cc, dark_mode_color_filter.cc); text darker than brightness 150 and backgrounds lighter than 205 get their CIELAB lightness flipped to min(110 - L, 100). */
export const chromiumAlgorithmicDarkening = (
	color: Rgba,
	role: PaintRole,
): Rgba => {
	const brightness = perceivedBrightness(color);
	const inverts =
		role === "text"
			? brightness < CHROMIUM_TEXT_THRESHOLD
			: brightness > CHROMIUM_BACKGROUND_THRESHOLD;
	if (!inverts) return color;
	const lab = chromiumLab.toLab(color);
	return darkenGray(
		chromiumLab.fromLab({ ...lab, l: Math.min(110 - lab.l, 100) }, color.alpha),
	);
};

/** Gmail iOS: approximated as a full luminance inversion that mirrors CIELAB lightness (100 - L) of every text and background colour, keeping hue; Gmail's code is not public, only the inversion is documented. */
export const luminanceInversion = (color: Rgba): Rgba => {
	const lab = chromiumLab.toLab(color);
	return chromiumLab.fromLab({ ...lab, l: 100 - lab.l }, color.alpha);
};

/** The reading pane colour Outlook.com dark mode compares against and draws behind the email. */
export const OUTLOOK_DARK_BASE = rgb(0x33, 0x33, 0x33);

const OUTLOOK_VALID_CONTRAST = 4.5;

/** Outlook.com `fixContrast` from transformElementForDarkMode.ts (published by Rémi Parmentier, 2021), without the simple-recolor path. */
const fixOutlookContrast = (color: Rgba, comparison: Rgba): Rgba => {
	const baseLightness = colorConvertLab.toLab(OUTLOOK_DARK_BASE).l;
	const lab = colorConvertLab.toLab(color);
	const comparisonLightness = colorConvertLab.toLab(comparison).l;
	const ceilingDark = 50;
	const floorLight = 50 + baseLightness;
	const midpoint = (floorLight + ceilingDark) / 2;
	const scaled = lab.l * ((100 - baseLightness) / 100) + baseLightness;
	const lightness =
		comparisonLightness > midpoint
			? ((Math.min(scaled, 2 * midpoint - scaled) - baseLightness) *
					(ceilingDark - baseLightness)) /
					(midpoint - baseLightness) +
				baseLightness
			: 100 -
				((100 - Math.max(scaled, 2 * midpoint - scaled)) * (100 - floorLight)) /
					(100 - midpoint);
	const fixed = colorConvertLab.fromLab({ ...lab, l: lightness }, color.alpha);
	return {
		r: Math.round(fixed.r),
		g: Math.round(fixed.g),
		b: Math.round(fixed.b),
		alpha: color.alpha,
	};
};

export interface OutlookElementPaint {
	text: Rgba;
	background: Rgba;
}

export interface OutlookRecolor {
	text: Rgba | null;
	background: Rgba | null;
}

/** Outlook.com partial invert of one element: a computed text colour below 4.5:1 against the dark pane is moved in CIELAB lightness, then the element's own background is moved if it is below 4.5:1 against that text; alpha is ignored in both checks, as the `color` package does. */
export const outlookPartialInvert = (
	paint: OutlookElementPaint,
): OutlookRecolor => {
	const text =
		contrastRatio(paint.text, OUTLOOK_DARK_BASE) < OUTLOOK_VALID_CONTRAST
			? fixOutlookContrast(paint.text, OUTLOOK_DARK_BASE)
			: null;
	const shownText = text ?? paint.text;
	const background =
		contrastRatio(paint.background, shownText) < OUTLOOK_VALID_CONTRAST
			? fixOutlookContrast(paint.background, shownText)
			: null;
	return { text, background };
};
