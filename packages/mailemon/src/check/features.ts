import type { ClientId } from "../core/types.js";

/** Optional layers that fall back to an intended design (dark-mode hooks, media queries, web fonts, `<picture>`, hover states) have no entry: a client that ignores them still shows a finished email. */
export const PROPERTY_FEATURES = [
	["animation", "css-animation"],
	["animation-name", "css-animation"],
	["animation-duration", "css-animation"],
	["animation-delay", "css-animation"],
	["animation-iteration-count", "css-animation"],
	["animation-direction", "css-animation"],
	["animation-fill-mode", "css-animation"],
	["animation-play-state", "css-animation"],
	["animation-timing-function", "css-animation"],
	["aspect-ratio", "css-aspect-ratio"],
	["backdrop-filter", "css-backdrop-filter"],
	["background-blend-mode", "css-background-blend-mode"],
	["background-clip", "css-background-clip"],
	["background-origin", "css-background-origin"],
	["background-position", "css-background-position"],
	["background-position-x", "css-background-position"],
	["background-position-y", "css-background-position"],
	["background-repeat", "css-background-repeat"],
	["background-size", "css-background-size"],
	["border-image", "css-border-image"],
	["border-image-source", "css-border-image"],
	["border-image-slice", "css-border-image"],
	["border-image-width", "css-border-image"],
	["border-image-outset", "css-border-image"],
	["border-image-repeat", "css-border-image"],
	["border-radius", "css-border-radius"],
	["border-top-left-radius", "css-border-radius"],
	["border-top-right-radius", "css-border-radius"],
	["border-bottom-left-radius", "css-border-radius"],
	["border-bottom-right-radius", "css-border-radius"],
	["border-start-start-radius", "css-border-radius-logical"],
	["border-start-end-radius", "css-border-radius-logical"],
	["border-end-start-radius", "css-border-radius-logical"],
	["border-end-end-radius", "css-border-radius-logical"],
	["border-inline", "css-border-inline-block"],
	["border-block", "css-border-inline-block"],
	["border-inline-start", "css-border-inline-block-individual"],
	["border-inline-end", "css-border-inline-block-individual"],
	["border-block-start", "css-border-inline-block-individual"],
	["border-block-end", "css-border-inline-block-individual"],
	["border-inline-color", "css-border-inline-block-longhand"],
	["border-inline-style", "css-border-inline-block-longhand"],
	["border-inline-width", "css-border-inline-block-longhand"],
	["border-block-color", "css-border-inline-block-longhand"],
	["border-block-style", "css-border-inline-block-longhand"],
	["border-block-width", "css-border-inline-block-longhand"],
	["border-spacing", "css-border-spacing"],
	["box-shadow", "css-box-shadow"],
	["box-sizing", "css-box-sizing"],
	["clear", "css-clear"],
	["clip-path", "css-clip-path"],
	["column-count", "css-column-count"],
	["columns", "css-column-layout-properties"],
	["column-width", "css-column-layout-properties"],
	["column-rule", "css-column-layout-properties"],
	["column-rule-color", "css-column-layout-properties"],
	["column-rule-style", "css-column-layout-properties"],
	["column-rule-width", "css-column-layout-properties"],
	["column-span", "css-column-layout-properties"],
	["column-fill", "css-column-layout-properties"],
	["filter", "css-filter"],
	["flex-direction", "css-flex-direction"],
	["flex-wrap", "css-flex-wrap"],
	["float", "css-float"],
	["gap", "css-gap"],
	["row-gap", "css-gap"],
	["column-gap", "css-gap"],
	["grid-template", "css-grid-template"],
	["grid-template-columns", "css-grid-template"],
	["grid-template-rows", "css-grid-template"],
	["grid-template-areas", "css-grid-template"],
	["inset", "css-inset"],
	["justify-content", "css-justify-content"],
	["align-items", "css-align-items"],
	["left", "css-left-right-top-bottom"],
	["right", "css-left-right-top-bottom"],
	["top", "css-left-right-top-bottom"],
	["bottom", "css-left-right-top-bottom"],
	["mask-image", "css-mask-image"],
	["max-height", "css-max-height"],
	["min-height", "css-min-height"],
	["min-width", "css-min-width"],
	["block-size", "css-block-inline-size"],
	["inline-size", "css-block-inline-size"],
	["max-block-size", "css-max-block-size"],
	["min-block-size", "css-min-block-size"],
	["max-inline-size", "css-max-inline-size"],
	["min-inline-size", "css-min-inline-size"],
	["margin-inline", "css-margin-inline-block"],
	["margin-block", "css-margin-inline-block"],
	["margin-inline-start", "css-margin-inline-start-end"],
	["margin-inline-end", "css-margin-inline-start-end"],
	["margin-block-start", "css-margin-block-start-end"],
	["margin-block-end", "css-margin-block-start-end"],
	["padding-inline", "css-padding-inline-block"],
	["padding-block", "css-padding-inline-block"],
	["padding-inline-start", "css-padding-inline-start-end"],
	["padding-inline-end", "css-padding-inline-start-end"],
	["padding-block-start", "css-padding-block-start-end"],
	["padding-block-end", "css-padding-block-start-end"],
	["mix-blend-mode", "css-mix-blend-mode"],
	["object-fit", "css-object-fit"],
	["object-position", "css-object-position"],
	["opacity", "css-opacity"],
	["outline", "css-outline"],
	["outline-color", "css-outline"],
	["outline-style", "css-outline"],
	["outline-width", "css-outline"],
	["outline-offset", "css-outline-offset"],
	["overflow", "css-overflow"],
	["overflow-x", "css-overflow"],
	["overflow-y", "css-overflow"],
	["overflow-wrap", "css-overflow-wrap"],
	["word-wrap", "css-word-wrap"],
	["position", "css-position"],
	["table-layout", "css-table-layout"],
	["text-shadow", "css-text-shadow"],
	["text-overflow", "css-text-overflow"],
	["text-decoration-thickness", "css-text-decoration-thickness"],
	["text-underline-offset", "css-text-underline-offset"],
	["text-wrap", "css-text-wrap"],
	["text-wrap-mode", "css-text-wrap"],
	["text-wrap-style", "css-text-wrap"],
	["transform", "css-transform"],
	["transform-origin", "css-transform"],
	["transition", "css-transition"],
	["transition-property", "css-transition"],
	["transition-duration", "css-transition"],
	["transition-delay", "css-transition"],
	["transition-timing-function", "css-transition"],
	["visibility", "css-visibility"],
	["white-space", "css-white-space"],
	["word-break", "css-word-break"],
	["writing-mode", "css-writing-mode"],
	["z-index", "css-z-index"],
] as const;

export const VALUE_FEATURES = [
	[
		/"type":"gradient","value":\{"type":"(?:repeating-)?linear"/,
		"css-linear-gradient",
	],
	[
		/"type":"gradient","value":\{"type":"(?:repeating-)?radial"/,
		"css-radial-gradient",
	],
	[
		/"type":"gradient","value":\{"type":"(?:repeating-)?conic"/,
		"css-conic-gradient",
	],
	[
		/^\{"property":"background(?:-image)?"[^]*?"type":"url"/,
		"css-background-image",
	],
	[/"type":"function","value":\{"type":"calc"/, "css-unit-calc"],
	[/"type":"function","value":\{"type":"min"/, "css-function-min"],
	[/"type":"function","value":\{"type":"max"/, "css-function-max"],
	[/"type":"function","value":\{"type":"clamp"/, "css-function-clamp"],
	[/"unit":"rem"/, "css-unit-rem"],
	[/"unit":"vh"/, "css-unit-vh"],
	[/"unit":"vw"/, "css-unit-vw"],
	[/"unit":"vmin"/, "css-unit-vmin"],
	[/"unit":"vmax"/, "css-unit-vmax"],
	[/"unit":"ch"/, "css-unit-ch"],
	[/"type":"light-dark"/, "css-function-light-dark"],
	[/"type":"(?:lab|lch|oklab|oklch)"/, "css-modern-color"],
	[/"alpha":0\.\d/, "css-rgba"],
	[/"type":"var"/, "css-variables"],
] as const;

export const DISPLAY_FEATURES = [
	["flex", "css-display-flex"],
	["grid", "css-display-grid"],
] as const;

export const PSEUDO_FEATURES = [
	["pseudo-class", "has", "css-pseudo-class-has"],
	["pseudo-class", "not", "css-pseudo-class-not"],
	["pseudo-class", "nth-child", "css-pseudo-class-nth-child"],
	["pseudo-class", "nth-last-child", "css-pseudo-class-nth-last-child"],
	["pseudo-class", "nth-of-type", "css-pseudo-class-nth-of-type"],
	["pseudo-class", "nth-last-of-type", "css-pseudo-class-nth-last-of-type"],
	["pseudo-class", "first-child", "css-pseudo-class-first-child"],
	["pseudo-class", "last-child", "css-pseudo-class-last-child"],
	["pseudo-class", "first-of-type", "css-pseudo-class-first-of-type"],
	["pseudo-class", "last-of-type", "css-pseudo-class-last-of-type"],
	["pseudo-class", "only-child", "css-pseudo-class-only-child"],
	["pseudo-class", "only-of-type", "css-pseudo-class-only-of-type"],
	["pseudo-class", "checked", "css-pseudo-class-checked"],
	["pseudo-class", "target", "css-pseudo-class-target"],
	["pseudo-element", "before", "css-pseudo-element-before"],
	["pseudo-element", "after", "css-pseudo-element-after"],
	["pseudo-element", "first-letter", "css-pseudo-element-first-letter"],
	["pseudo-element", "first-line", "css-pseudo-element-first-line"],
	["pseudo-element", "marker", "css-pseudo-element-marker"],
	["pseudo-element", "placeholder", "css-pseudo-element-placeholder"],
] as const;

export const AT_RULE_FEATURES = [
	["import", "css-at-import"],
	["keyframes", "css-at-keyframes"],
	["supports", "css-at-supports"],
] as const;

export const NESTING_FEATURE = "css-nesting";

export const CUSTOM_PROPERTY_FEATURE = "css-variables";

export const ELEMENT_FEATURES = [
	["svg", "html-svg"],
	["video", "html-video"],
	["audio", "html-audio"],
	["form", "html-form"],
	["select", "html-select"],
	["textarea", "html-textarea"],
	["dialog", "html-dialog"],
	["marquee", "html-marquee"],
	["object", "html-object"],
	["meter", "html-meter"],
	["progress", "html-progress"],
	["base", "html-base"],
	["link", "html-link"],
	["bdi", "html-bdi"],
	["article", "html-semantics"],
	["aside", "html-semantics"],
	["details", "html-semantics"],
	["figcaption", "html-semantics"],
	["figure", "html-semantics"],
	["footer", "html-semantics"],
	["header", "html-semantics"],
	["main", "html-semantics"],
	["mark", "html-semantics"],
	["nav", "html-semantics"],
	["section", "html-semantics"],
	["summary", "html-semantics"],
	["time", "html-semantics"],
] as const;

export const INPUT_FEATURES = [
	["checkbox", "html-input-checkbox"],
	["radio", "html-input-radio"],
	["hidden", "html-input-hidden"],
	["submit", "html-input-submit"],
	["reset", "html-input-reset"],
	["text", "html-input-text"],
] as const;

export const BUTTON_FEATURES = [
	["submit", "html-button-submit"],
	["reset", "html-button-reset"],
] as const;

export const ATTRIBUTE_FEATURES = [
	["srcset", "html-srcset"],
	["sizes", "html-srcset"],
	["loading", "html-loading-attribute"],
	["hidden", "html-hidden"],
	["popover", "html-popover"],
	["command", "html-command-attribute"],
	["commandfor", "html-command-attribute"],
] as const;

export const ANCHOR_LINK_FEATURE = "html-anchor-links";

export const IMAGE_FORMAT_FEATURES = [
	["webp", "image-webp"],
	["avif", "image-avif"],
	["svg", "image-svg"],
	["svg+xml", "image-svg"],
	["heic", "image-heif"],
	["heif", "image-heif"],
	["tif", "image-tiff"],
	["tiff", "image-tiff"],
	["ico", "image-ico"],
	["x-icon", "image-ico"],
	["bmp", "image-bmp"],
	["mp4", "image-mp4"],
] as const;

export const BASE64_IMAGE_FEATURE = "image-base64";

export type FeatureSlug =
	| (typeof PROPERTY_FEATURES)[number][1]
	| (typeof VALUE_FEATURES)[number][1]
	| (typeof DISPLAY_FEATURES)[number][1]
	| (typeof PSEUDO_FEATURES)[number][2]
	| (typeof AT_RULE_FEATURES)[number][1]
	| typeof NESTING_FEATURE
	| typeof CUSTOM_PROPERTY_FEATURE
	| (typeof ELEMENT_FEATURES)[number][1]
	| (typeof INPUT_FEATURES)[number][1]
	| (typeof BUTTON_FEATURES)[number][1]
	| (typeof ATTRIBUTE_FEATURES)[number][1]
	| typeof ANCHOR_LINK_FEATURE
	| (typeof IMAGE_FORMAT_FEATURES)[number][1]
	| typeof BASE64_IMAGE_FEATURE;

export const FEATURE_SLUGS: readonly FeatureSlug[] = [
	...new Set<FeatureSlug>([
		...PROPERTY_FEATURES.map(([, slug]) => slug),
		...VALUE_FEATURES.map(([, slug]) => slug),
		...DISPLAY_FEATURES.map(([, slug]) => slug),
		...PSEUDO_FEATURES.map(([, , slug]) => slug),
		...AT_RULE_FEATURES.map(([, slug]) => slug),
		NESTING_FEATURE,
		CUSTOM_PROPERTY_FEATURE,
		...ELEMENT_FEATURES.map(([, slug]) => slug),
		...INPUT_FEATURES.map(([, slug]) => slug),
		...BUTTON_FEATURES.map(([, slug]) => slug),
		...ATTRIBUTE_FEATURES.map(([, slug]) => slug),
		ANCHOR_LINK_FEATURE,
		...IMAGE_FORMAT_FEATURES.map(([, slug]) => slug),
		BASE64_IMAGE_FEATURE,
	]),
].toSorted();

export interface FeatureSupport {
	title: string;
	testedAt: string;
	unsupported: readonly ClientId[];
}

export interface CaniemailData {
	updatedAt: string;
	features: Readonly<Record<FeatureSlug, FeatureSupport>>;
}
