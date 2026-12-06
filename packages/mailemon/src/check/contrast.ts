import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";
import { isTag } from "domhandler";
import type { Element } from "domhandler";
import juice from "juice";
import type { CssColor, Declaration, Rule, StyleRule } from "lightningcss";

import { printRules } from "../core/theme.js";
import { CLIENT_IDS } from "../core/types.js";
import type { ClientId, Diagnostic } from "../core/types.js";
import { hasVisibleText } from "./accessibility.js";
import { listClients } from "./clients.js";
import { composite, contrastRatio, hex, rgb } from "./color.js";
import type { Rgba } from "./color.js";
import {
	parseStyleAttribute,
	parseStylesheet,
	ruleDeclarations,
} from "./css.js";
import {
	chromiumAlgorithmicDarkening,
	luminanceInversion,
	OUTLOOK_DARK_BASE,
	outlookPartialInvert,
} from "./darkening.js";

interface FontSize {
	unit: "px" | "em" | "rem";
	value: number;
}

interface Paint {
	color: Rgba | null;
	background: Rgba | null;
	backgroundImage: boolean;
	hidden: boolean;
	fontSize: FontSize | null;
	bold: boolean | null;
}

interface Layout {
	parent: readonly number[];
	isLink: readonly boolean[];
	samples: readonly TextSample[];
}

interface TextSample {
	index: number;
	text: string;
	large: boolean;
}

interface Palette {
	color: readonly (Rgba | null)[];
	background: readonly (Rgba | null)[];
	backgroundImage: readonly boolean[];
	canvas: Rgba;
	text: Rgba;
	link: Rgba | null;
}

interface Failure {
	text: string;
	ratio: number;
	color: Rgba;
	background: Rgba;
}

interface Scheme {
	rule: string;
	severity: Diagnostic["severity"];
	view: string;
	clients: readonly ClientId[];
	palette: Palette;
}

const WHITE = rgb(255, 255, 255);
const BLACK = rgb(0, 0, 0);
const LINK_BLUE = rgb(0, 0, 238);
const TRANSPARENT: Rgba = { ...BLACK, alpha: 0 };

/** Assumed Apple Mail dark canvas and text: the macOS dark text background (#1e1e1e) and white; Apple publishes no values for email. */
const APPLE_MAIL_DARK_CANVAS = rgb(0x1e, 0x1e, 0x1e);

const NORMAL_TEXT_CONTRAST = 4.5;
const LARGE_TEXT_CONTRAST = 3;
const LARGE_TEXT_PX = 24;
const LARGE_BOLD_TEXT_PX = 56 / 3;
const ROOT_FONT_PX = 16;
const SHOWN_EXAMPLES = 3;

const DARK_CSS_CLIENTS = [
	"apple-mail-macos",
	"apple-mail-ios",
	"outlook-macos",
	"outlook-ios",
	"outlook-android",
	"samsung-email",
] as const satisfies readonly ClientId[];

const OUTLOOK_HOOKS = new Set(["data-ogsc", "data-ogsb"]);

const DARK_QUERY =
	'"name":"prefers-color-scheme","value":{"type":"ident","value":"dark"}';

const HEADING_SIZES = new Map<string, number>([
	["h1", 2],
	["h2", 1.5],
	["h3", 1.17],
	["h4", 1],
	["h5", 0.83],
	["h6", 0.67],
]);

const BOLD_TAGS = new Set([
	"b",
	"strong",
	"th",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
]);

const KEYWORD_FONT_SIZES = new Map<string, number>([
	["xx-small", 9],
	["x-small", 10],
	["small", 13],
	["medium", 16],
	["large", 18],
	["x-large", 24],
	["xx-large", 32],
	["xxx-large", 48],
]);

const JUICE_OPTIONS = {
	preserveImportant: true,
	applyWidthAttributes: false,
	applyHeightAttributes: false,
	applyAttributesTableElements: false,
};

const EMPTY_PAINT: Paint = {
	color: null,
	background: null,
	backgroundImage: false,
	hidden: false,
	fontSize: null,
	bold: null,
};

const fontSizeOf = (
	declaration: Extract<Declaration, { property: "font-size" }>,
): FontSize | null => {
	const size = declaration.value;
	if (size.type === "absolute") {
		const px = KEYWORD_FONT_SIZES.get(size.value);
		return px === undefined ? null : { unit: "px", value: px };
	}
	if (size.type !== "length") return null;
	const length = size.value;
	if (length.type === "percentage") return { unit: "em", value: length.value };
	if (length.type !== "dimension") return null;
	const { unit, value } = length.value;
	if (unit === "px") return { unit: "px", value };
	if (unit === "pt") return { unit: "px", value: (value * 4) / 3 };
	if (unit === "em" || unit === "rem") return { unit, value };
	return null;
};

const rgbaOf = (color: CssColor | undefined): Rgba | null =>
	color instanceof Object && color.type === "rgb" ? color : null;

const applyDeclarations = (
	paint: Paint,
	declarations: readonly Declaration[],
): Paint => {
	let next = paint;
	for (const declaration of declarations) {
		if (declaration.property === "color") {
			next = {
				...next,
				color: rgbaOf(declaration.value),
			};
		} else if (declaration.property === "background-color") {
			next = {
				...next,
				background: rgbaOf(declaration.value),
			};
		} else if (declaration.property === "background") {
			next = {
				...next,
				background: rgbaOf(declaration.value.at(-1)?.color),
				backgroundImage: declaration.value.some(
					(layer) => layer.image.type !== "none",
				),
			};
		} else if (declaration.property === "background-image") {
			next = {
				...next,
				backgroundImage: declaration.value.some(
					(image) => image.type !== "none",
				),
			};
		} else if (declaration.property === "display") {
			next = {
				...next,
				hidden:
					declaration.value.type === "keyword" &&
					declaration.value.value === "none",
			};
		} else if (declaration.property === "visibility") {
			next = { ...next, hidden: declaration.value !== "visible" };
		} else if (declaration.property === "font-size") {
			next = { ...next, fontSize: fontSizeOf(declaration) };
		} else if (declaration.property === "font-weight") {
			const weight = declaration.value;
			next = {
				...next,
				bold:
					weight.type === "bolder" ||
					(weight.type === "absolute" &&
						(weight.value.type === "bold" ||
							(weight.value.type === "weight" && weight.value.value >= 700))),
			};
		}
	}
	return next;
};

const attributeColor = (value: string | undefined): Rgba | null =>
	value === undefined
		? null
		: applyDeclarations(EMPTY_PAINT, parseStyleAttribute(`color:${value}`))
				.color;

const paintOf = (element: Element, cache: Map<string, Paint>): Paint => {
	const attributes = element.attribs;
	const key = [
		attributes.style ?? "",
		attributes.bgcolor ?? "",
		element.tagName === "font" ? (attributes.color ?? "") : "",
		attributes.background === undefined ? "" : "image",
	].join("\n");
	const cached = cache.get(key);
	if (cached !== undefined) return cached;
	const hinted: Paint = {
		...EMPTY_PAINT,
		color: element.tagName === "font" ? attributeColor(attributes.color) : null,
		background: attributeColor(attributes.bgcolor),
		backgroundImage: attributes.background !== undefined,
	};
	const paint = applyDeclarations(
		hinted,
		parseStyleAttribute(attributes.style ?? ""),
	);
	cache.set(key, paint);
	return paint;
};

const elementsOf = ($: CheerioAPI): Element[] => [
	...$("body").toArray(),
	...$("body").find("*").toArray(),
];

const directText = (element: Element): string =>
	element.children
		.map((child) => (child.type === "text" ? child.data : ""))
		.join("")
		.replace(/\s+/g, " ")
		.trim();

const resolveFontSize = (size: FontSize, parentPx: number): number => {
	if (size.unit === "px") return size.value;
	if (size.unit === "rem") return size.value * ROOT_FONT_PX;
	return size.value * parentPx;
};

const layoutOf = (
	elements: readonly Element[],
	paints: readonly Paint[],
): Layout => {
	const indexOf = new Map(elements.map((element, index) => [element, index]));
	const parent: number[] = [];
	const hidden: boolean[] = [];
	const sizes: number[] = [];
	const bold: boolean[] = [];
	const samples: TextSample[] = [];
	for (const [index, element] of elements.entries()) {
		const paint = paints[index] ?? EMPTY_PAINT;
		const up =
			element.parent?.type === "tag" ? (indexOf.get(element.parent) ?? -1) : -1;
		parent.push(up);
		const tag = element.tagName.toLowerCase();
		const heading = HEADING_SIZES.get(tag);
		const ownSize =
			paint.fontSize ??
			(heading === undefined ? null : { unit: "em" as const, value: heading });
		const parentPx = sizes[up] ?? ROOT_FONT_PX;
		const px = ownSize === null ? parentPx : resolveFontSize(ownSize, parentPx);
		sizes.push(px);
		const isBold = paint.bold ?? (BOLD_TAGS.has(tag) || (bold[up] ?? false));
		bold.push(isBold);
		const isHidden = paint.hidden || (hidden[up] ?? false);
		hidden.push(isHidden);
		const text = directText(element);
		if (!isHidden && hasVisibleText(text)) {
			samples.push({
				index,
				text: text.length > 40 ? `${text.slice(0, 39)}…` : text,
				large: px >= LARGE_TEXT_PX || (isBold && px >= LARGE_BOLD_TEXT_PX),
			});
		}
	}
	const isLink = elements.map(
		(element) => element.tagName === "a" && element.attribs.href !== undefined,
	);
	return { parent, isLink, samples };
};

const textColors = (layout: Layout, palette: Palette): Rgba[] => {
	const colors: Rgba[] = [];
	for (const [index, up] of layout.parent.entries()) {
		const link = layout.isLink[index] === true ? palette.link : null;
		colors.push(palette.color[index] ?? link ?? colors[up] ?? palette.text);
	}
	return colors;
};

const backgroundBehind = (
	layout: Layout,
	palette: Palette,
	index: number,
): Rgba | null => {
	const layers: Rgba[] = [];
	let current = index;
	while (current >= 0) {
		if (palette.backgroundImage[current] === true) return null;
		const background = palette.background[current];
		if (
			background !== null &&
			background !== undefined &&
			background.alpha > 0
		) {
			layers.push(background);
			if (background.alpha >= 1) break;
		}
		current = layout.parent[current] ?? -1;
	}
	return layers.reduceRight(
		(below, layer) => composite(layer, below),
		palette.canvas,
	);
};

const failuresOf = (layout: Layout, palette: Palette): Failure[] => {
	const colors = textColors(layout, palette);
	return layout.samples.flatMap((sample) => {
		const background = backgroundBehind(layout, palette, sample.index);
		const color = colors[sample.index];
		if (background === null || color === undefined) return [];
		const shown = composite(color, background);
		const ratio = contrastRatio(shown, background);
		const minimum = sample.large ? LARGE_TEXT_CONTRAST : NORMAL_TEXT_CONTRAST;
		return ratio < minimum
			? [{ text: sample.text, ratio, color: shown, background }]
			: [];
	});
};

const paletteOf = (
	paints: readonly Paint[],
	defaults: Pick<Palette, "canvas" | "text" | "link">,
): Palette => ({
	color: paints.map((paint) => paint.color),
	background: paints.map((paint) => paint.background),
	backgroundImage: paints.map((paint) => paint.backgroundImage),
	...defaults,
});

const recolored = (
	palette: Palette,
	text: (color: Rgba) => Rgba,
	background: (color: Rgba) => Rgba,
): Palette => ({
	color: palette.color.map((color) => (color === null ? null : text(color))),
	background: palette.background.map((color) =>
		color === null ? null : background(color),
	),
	backgroundImage: palette.backgroundImage,
	canvas: background(palette.canvas),
	text: text(palette.text),
	link: palette.link === null ? null : text(palette.link),
});

const isOutlookHook = (rule: StyleRule): boolean =>
	rule.selectors.some((selector) => {
		const first = selector[0];
		return first?.type === "attribute" && OUTLOOK_HOOKS.has(first.name);
	});

interface Stylesheets {
	light: Rule[];
	dark: Rule[];
	outlook: StyleRule[];
}

const stylesheetsOf = ($: CheerioAPI): Stylesheets => {
	const sheets: Stylesheets = { light: [], dark: [], outlook: [] };
	for (const element of $("style").toArray()) {
		for (const rule of parseStylesheet($(element).text())) {
			if (rule.type === "style") {
				if (isOutlookHook(rule.value)) sheets.outlook.push(rule.value);
				else sheets.light.push(rule);
			} else if (
				rule.type === "media" &&
				JSON.stringify(rule.value.query).includes(DARK_QUERY)
			) {
				sheets.dark.push(...rule.value.rules);
			}
		}
	}
	return sheets;
};

const inline = ($: CheerioAPI, rules: Rule[]): CheerioAPI => {
	if (rules.length > 0)
		juice.inlineDocument($, printRules(rules), JUICE_OPTIONS);
	return $;
};

const selectorText = (rule: StyleRule): string => {
	const printed = printRules([{ type: "style", value: rule }]);
	return printed.slice(0, printed.indexOf("{")).trim();
};

const outlookPalette = (
	base: Palette,
	layout: Layout,
	doc: CheerioAPI,
	elements: readonly Element[],
	rules: readonly StyleRule[],
): Palette => {
	const color = [...base.color];
	const background = [...base.background];
	const recolorText: boolean[] = [];
	const recolorBackground: boolean[] = [];
	const computed: Rgba[] = [];
	for (const [index, up] of layout.parent.entries()) {
		const link = layout.isLink[index] === true ? base.link : null;
		const text = color[index] ?? link ?? computed[up] ?? base.text;
		const result = outlookPartialInvert({
			text,
			background: background[index] ?? TRANSPARENT,
		});
		if (result.text !== null) color[index] = result.text;
		if (result.background !== null) background[index] = result.background;
		computed.push(result.text ?? text);
		recolorText.push(result.text !== null);
		recolorBackground.push(result.background !== null);
		const element = elements[index];
		if (element === undefined) continue;
		if (result.text !== null) element.attribs["data-ogsc"] = "";
		if (result.background !== null) element.attribs["data-ogsb"] = "";
	}
	const indexOf = new Map(elements.map((element, index) => [element, index]));
	for (const rule of rules) {
		const paint = applyDeclarations(
			EMPTY_PAINT,
			ruleDeclarations({ type: "style", value: rule }),
		);
		let matched: Element[] = [];
		try {
			matched = doc(selectorText(rule)).toArray().filter(isTag);
		} catch {
			continue;
		}
		for (const element of matched) {
			const index = indexOf.get(element);
			if (index === undefined) continue;
			if (paint.color !== null && recolorText[index] !== true) {
				color[index] = paint.color;
			}
			if (paint.background !== null && recolorBackground[index] !== true) {
				background[index] = paint.background;
			}
		}
	}
	return { ...base, color, background, canvas: OUTLOOK_DARK_BASE };
};

const blocksGmailDarkening = ($: CheerioAPI): boolean =>
	$('meta[name="color-scheme"], meta[name="supported-color-schemes"]')
		.toArray()
		.some((meta) => {
			const content = meta.attribs.content?.trim() ?? "";
			return content === "light only" || content === "only light";
		});

const failureMessage = (
	scheme: Scheme,
	failures: readonly Failure[],
): string => {
	const examples = failures
		.slice(0, SHOWN_EXAMPLES)
		.map(
			(failure) =>
				`"${failure.text}" ${failure.ratio.toFixed(2)}:1 (${hex(failure.color)} on ${hex(failure.background)})`,
		)
		.join(", ");
	const more =
		failures.length > SHOWN_EXAMPLES
			? `, and ${failures.length - SHOWN_EXAMPLES} more`
			: "";
	const count =
		failures.length === 1
			? "1 text element is"
			: `${failures.length} text elements are`;
	return `${count} below ${NORMAL_TEXT_CONTRAST}:1 contrast (${LARGE_TEXT_CONTRAST}:1 for large text) ${scheme.view}: ${examples}${more}.`;
};

export const contrastDiagnostics = (html: string): Diagnostic[] => {
	const light = cheerio.load(html);
	const sheets = stylesheetsOf(light);
	inline(light, sheets.light);
	const cache = new Map<string, Paint>();
	const lightElements = elementsOf(light);
	const lightPaints = lightElements.map((element) => paintOf(element, cache));
	const layout = layoutOf(lightElements, lightPaints);
	const lightPalette = paletteOf(lightPaints, {
		canvas: WHITE,
		text: BLACK,
		link: LINK_BLUE,
	});

	const dark =
		sheets.dark.length > 0
			? inline(cheerio.load(light.html()), sheets.dark)
			: null;
	const darkElements = dark === null ? null : elementsOf(dark);
	const darkPalette =
		darkElements === null
			? null
			: paletteOf(
					darkElements.map((element) => paintOf(element, cache)),
					{ canvas: APPLE_MAIL_DARK_CANVAS, text: WHITE, link: null },
				);
	const gmailGoogleAccountsLight = blocksGmailDarkening(light);
	const gmailClients = (app: ClientId): readonly ClientId[] =>
		gmailGoogleAccountsLight
			? ["gmail-non-google-account"]
			: [app, "gmail-non-google-account"];

	const schemes: Scheme[] = [
		{
			rule: "contrast-light",
			severity: "error",
			view: "in light mode",
			clients: CLIENT_IDS,
			palette: lightPalette,
		},
		...(darkPalette === null
			? []
			: [
					{
						rule: "contrast-dark",
						severity: "warning" as const,
						view: `in the dark theme from the email's prefers-color-scheme CSS, as shown by ${listClients(DARK_CSS_CLIENTS)}`,
						clients: DARK_CSS_CLIENTS,
						palette: darkPalette,
					},
				]),
		{
			rule: "contrast-chromium-darkening",
			severity: "warning",
			view: `in dark mode in ${listClients(gmailClients("gmail-android"))}, simulated with Chromium algorithmic darkening`,
			clients: gmailClients("gmail-android"),
			palette: recolored(
				lightPalette,
				(color) => chromiumAlgorithmicDarkening(color, "text"),
				(color) => chromiumAlgorithmicDarkening(color, "background"),
			),
		},
		{
			rule: "contrast-luminance-inversion",
			severity: "warning",
			view: `in dark mode in ${listClients(gmailClients("gmail-ios"))}, simulated as a luminance inversion`,
			clients: gmailClients("gmail-ios"),
			palette: recolored(lightPalette, luminanceInversion, luminanceInversion),
		},
		{
			rule: "contrast-outlook-partial-invert",
			severity: "warning",
			view: "in dark mode in Outlook.com, simulated with its partial invert",
			clients: ["outlook-web"],
			palette: outlookPalette(
				{ ...(darkPalette ?? lightPalette), text: BLACK, link: LINK_BLUE },
				layout,
				dark ?? light,
				darkElements ?? lightElements,
				sheets.outlook,
			),
		},
	];

	return schemes.flatMap((scheme) => {
		const failures = failuresOf(layout, scheme.palette);
		return failures.length === 0
			? []
			: [
					{
						rule: scheme.rule,
						severity: scheme.severity,
						message: failureMessage(scheme, failures),
						clients: scheme.clients,
						testedAt: null,
						source: null,
					},
				];
	});
};
