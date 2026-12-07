export { registerTemplate } from "./svelte/compiled.js";
export { render } from "./svelte/render.js";
export type { SvelteRenderOptions } from "./svelte/render.js";
export { default as Body } from "./svelte/Body.svelte";
export { default as Button } from "./svelte/Button.svelte";
export { default as CodeBlock } from "./svelte/CodeBlock.svelte";
export { default as CodeInline } from "./svelte/CodeInline.svelte";
export { default as Column } from "./svelte/Column.svelte";
export { default as Columns } from "./svelte/Columns.svelte";
export { default as Container } from "./svelte/Container.svelte";
export { default as Font } from "./svelte/Font.svelte";
export { default as Heading } from "./svelte/Heading.svelte";
export { default as Hr } from "./svelte/Hr.svelte";
export { default as Img } from "./svelte/Img.svelte";
export { default as Link } from "./svelte/Link.svelte";
export { default as Markdown } from "./svelte/Markdown.svelte";
export { default as NotOutlook } from "./svelte/NotOutlook.svelte";
export { default as NotPlaintext } from "./svelte/NotPlaintext.svelte";
export { default as Outlook } from "./svelte/Outlook.svelte";
export { default as OutlookBackground } from "./svelte/OutlookBackground.svelte";
export { default as Plaintext } from "./svelte/Plaintext.svelte";
export { default as Preview } from "./svelte/Preview.svelte";
export { default as Raw } from "./svelte/Raw.svelte";
export { default as Row } from "./svelte/Row.svelte";
export { default as Section } from "./svelte/Section.svelte";
export { default as Spacer } from "./svelte/Spacer.svelte";
export { default as Text } from "./svelte/Text.svelte";
export { default as WithUrl } from "./svelte/WithUrl.svelte";
export type { RenderOptions, RenderResult } from "./core/types.js";
export { renderDocument } from "./core/render-document.js";
export { escapeAttribute } from "./core/shell.js";
export { CLIENT_IDS } from "./core/types.js";
export type {
	ClientId,
	ColorSchemeMode,
	Diagnostic,
	DiagnosticSeverity,
	EmailContent,
	RenderSize,
	SourceLocation,
	TextDirection,
} from "./core/types.js";
