import type { Rgba } from "../../../../packages/mailemon/src/check/color.ts";
import {
	chromiumAlgorithmicDarkening,
	luminanceInversion,
	OUTLOOK_DARK_BASE,
	outlookPartialInvert,
} from "../../../../packages/mailemon/src/check/darkening.ts";

export type ViewId =
	| "light"
	| "dark"
	| "gmail-ios"
	| "gmail-android"
	| "outlook";

export interface View {
	id: ViewId;
	label: string;
	hint: string;
	tone: string;
	detail: string;
}

export const VIEWS: readonly [View, ...View[]] = [
	{
		id: "light",
		label: "Light",
		hint: "Every client in light mode",
		tone: "#ffffff",
		detail:
			"The email with its light styles, as every client shows it in light mode.",
	},
	{
		id: "dark",
		label: "Dark",
		hint: "Apple Mail, Outlook apps, Samsung Email",
		tone: "#1c1c1e",
		detail:
			"The email's own prefers-color-scheme dark styles, as Apple Mail, the Outlook apps and Samsung Email apply them.",
	},
	{
		id: "gmail-ios",
		label: "Gmail iOS",
		hint: "Every colour inverted",
		tone: "#000000",
		detail:
			"Gmail for iOS in dark mode, simulated as a luminance inversion of every light colour.",
	},
	{
		id: "gmail-android",
		label: "Gmail Android",
		hint: "Chromium darkening",
		tone: "#121212",
		detail:
			"Gmail for Android in dark mode, simulated with Chromium algorithmic darkening.",
	},
	{
		id: "outlook",
		label: "Outlook.com",
		hint: "Dark styles, then a partial invert",
		tone: "#333333",
		detail:
			"Outlook.com in dark mode: the email's dark styles, then its partial invert on a #333333 reading pane.",
	},
];

export const GMAIL_LIGHT_ONLY_NOTE =
	"Gmail keeps this email light for Google accounts, because the email sets color-scheme to light only. This simulation shows a non-Google account in the Gmail app, which also removes every <style> block.";

const DARK_QUERY = /\(\s*prefers-color-scheme\s*:\s*dark\s*\)/gi;
const LIGHT_QUERY = /\(\s*prefers-color-scheme\s*:\s*light\s*\)/gi;
const ALWAYS = "(min-width: 0px)";
const NEVER = "(max-width: 0px)";
const RGB =
	/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/;
const SIDES = ["top", "right", "bottom", "left"] as const;
const SKIPPED = new Set([
	"HEAD",
	"META",
	"TITLE",
	"STYLE",
	"LINK",
	"SCRIPT",
	"BASE",
]);
const TRANSPARENT: Rgba = { r: 0, g: 0, b: 0, alpha: 0 };
const WHITE: Rgba = { r: 255, g: 255, b: 255, alpha: 1 };

type StyledElement = Element & ElementCSSInlineStyle;

interface Paint {
	element: StyledElement;
	color: Rgba | null;
	background: Rgba | null;
	borders: readonly (Rgba | null)[];
}

const parseColor = (value: string): Rgba | null => {
	const match = RGB.exec(value.trim());
	if (match === null) return null;
	const alpha = match[4];
	return {
		r: Number(match[1]),
		g: Number(match[2]),
		b: Number(match[3]),
		alpha:
			alpha === undefined
				? 1
				: alpha.endsWith("%")
					? Number(alpha.slice(0, -1)) / 100
					: Number(alpha),
	};
};

const formatColor = (color: Rgba): string => {
	const channel = (value: number): number =>
		Math.round(Math.min(Math.max(value, 0), 255));
	return `rgb(${channel(color.r)} ${channel(color.g)} ${channel(color.b)} / ${color.alpha})`;
};

const isMediaRule = (rule: CSSRule): rule is CSSMediaRule =>
	"media" in rule && "cssRules" in rule;

const hasRules = (rule: CSSRule): rule is CSSGroupingRule => "cssRules" in rule;

const setPreferredScheme = (
	rules: CSSRuleList,
	scheme: "light" | "dark",
): void => {
	for (const rule of rules) {
		if (isMediaRule(rule)) {
			const text = rule.media.mediaText;
			const next = text
				.replace(DARK_QUERY, scheme === "dark" ? ALWAYS : NEVER)
				.replace(LIGHT_QUERY, scheme === "dark" ? NEVER : ALWAYS);
			if (next !== text) rule.media.mediaText = next;
		}
		if (hasRules(rule)) setPreferredScheme(rule.cssRules, scheme);
	}
};

const styledElements = (doc: Document): StyledElement[] =>
	[doc.documentElement, ...doc.documentElement.querySelectorAll("*")].filter(
		(element): element is StyledElement =>
			"style" in element && !SKIPPED.has(element.tagName.toUpperCase()),
	);

const paintOf = (element: StyledElement, view: Window): Paint => {
	const style = view.getComputedStyle(element);
	const background = parseColor(style.backgroundColor);
	return {
		element,
		color: parseColor(style.color),
		background: background !== null && background.alpha > 0 ? background : null,
		borders: SIDES.map((side) =>
			style.getPropertyValue(`border-${side}-style`) === "none" ||
			Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) === 0
				? null
				: parseColor(style.getPropertyValue(`border-${side}-color`)),
		),
	};
};

const setColor = (
	element: StyledElement,
	property: string,
	color: Rgba,
): void => {
	element.style.setProperty(property, formatColor(color), "important");
};

const canvasNeedsPaint = (paints: readonly Paint[], doc: Document): boolean =>
	paints.every(
		(paint) =>
			(paint.element !== doc.documentElement && paint.element !== doc.body) ||
			paint.background === null,
	);

const recolorAll = (
	doc: Document,
	view: Window,
	text: (color: Rgba) => Rgba,
	background: (color: Rgba) => Rgba,
): void => {
	const paints = styledElements(doc).map((element) => paintOf(element, view));
	const paintCanvas = canvasNeedsPaint(paints, doc);
	for (const paint of paints) {
		if (paint.color !== null)
			setColor(paint.element, "color", text(paint.color));
		if (paint.background !== null) {
			setColor(paint.element, "background-color", background(paint.background));
		}
		for (const [index, border] of paint.borders.entries()) {
			if (border === null) continue;
			setColor(
				paint.element,
				`border-${SIDES[index]}-color`,
				background(border),
			);
		}
	}
	if (paintCanvas) {
		setColor(doc.documentElement, "background-color", background(WHITE));
	}
};

const outlookInvert = (doc: Document, view: Window): void => {
	const paints = styledElements(doc).map((element) => paintOf(element, view));
	const paintCanvas = canvasNeedsPaint(paints, doc);
	for (const paint of paints) {
		if (paint.color === null) continue;
		const result = outlookPartialInvert({
			text: paint.color,
			background: paint.background ?? TRANSPARENT,
		});
		if (result.text !== null) {
			setColor(paint.element, "color", result.text);
			paint.element.setAttribute("data-ogsc", "");
		}
		if (result.background !== null && paint.background !== null) {
			setColor(paint.element, "background-color", result.background);
			paint.element.setAttribute("data-ogsb", "");
		}
	}
	if (paintCanvas) {
		setColor(doc.documentElement, "background-color", OUTLOOK_DARK_BASE);
	}
};

export const setsLightOnly = (doc: Document): boolean =>
	[...doc.querySelectorAll('meta[name="color-scheme"]')].some((meta) => {
		const content = meta.getAttribute("content")?.trim() ?? "";
		return content === "light only" || content === "only light";
	});

export interface AppliedView {
	note: string | null;
	canvas: string;
}

const LIGHT_CANVAS = "#ffffff";
const APPLE_MAIL_DARK_CANVAS = "#1e1e1e";

export const applyView = (doc: Document, id: ViewId): AppliedView => {
	const view = doc.defaultView;
	if (view === null) return { note: null, canvas: LIGHT_CANVAS };
	const base = doc.createElement("base");
	base.target = "_blank";
	doc.head.prepend(base);
	const lightOnly = setsLightOnly(doc);
	const gmail = id === "gmail-ios" || id === "gmail-android";
	if (gmail && lightOnly) {
		for (const style of doc.querySelectorAll("style, link[rel='stylesheet']")) {
			style.remove();
		}
	}
	const scheme = id === "dark" || id === "outlook" ? "dark" : "light";
	for (const sheet of doc.styleSheets)
		setPreferredScheme(sheet.cssRules, scheme);
	const supportsDark = view
		.getComputedStyle(doc.documentElement)
		.getPropertyValue("color-scheme")
		.includes("dark");
	const dark = id === "dark" && supportsDark;
	doc.documentElement.style.setProperty(
		"color-scheme",
		dark ? "dark" : "light",
	);
	if (id === "gmail-ios") {
		recolorAll(doc, view, luminanceInversion, luminanceInversion);
	} else if (id === "gmail-android") {
		recolorAll(
			doc,
			view,
			(color) => chromiumAlgorithmicDarkening(color, "text"),
			(color) => chromiumAlgorithmicDarkening(color, "background"),
		);
	} else if (id === "outlook") {
		outlookInvert(doc, view);
	}
	return {
		note: gmail && lightOnly ? GMAIL_LIGHT_ONLY_NOTE : null,
		canvas: dark ? APPLE_MAIL_DARK_CANVAS : LIGHT_CANVAS,
	};
};
