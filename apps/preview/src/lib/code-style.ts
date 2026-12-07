import { HighlightStyle } from "@codemirror/language";
import {
	Decoration,
	EditorView,
	MatchDecorator,
	ViewPlugin,
	type DecorationSet,
	type ViewUpdate,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";

export const highlight = HighlightStyle.define([
	{
		tag: [tags.keyword, tags.controlKeyword, tags.moduleKeyword],
		color: "var(--code-keyword)",
	},
	{ tag: [tags.tagName, tags.angleBracket], color: "var(--code-tag)" },
	{
		tag: [
			tags.typeName,
			tags.className,
			tags.namespace,
			tags.labelName,
			tags.definition(tags.typeName),
		],
		color: "var(--code-component)",
	},
	{
		tag: [
			tags.brace,
			tags.special(tags.brace),
			tags.meta,
			tags.processingInstruction,
		],
		color: "var(--code-keyword)",
	},
	{
		tag: [tags.attributeName, tags.propertyName],
		color: "var(--code-attribute)",
	},
	{ tag: [tags.string, tags.attributeValue], color: "var(--code-string)" },
	{ tag: [tags.comment], color: "var(--muted)", fontStyle: "normal" },
	{
		tag: [tags.variableName, tags.function(tags.variableName)],
		color: "var(--code-variable)",
	},
	{ tag: [tags.number, tags.bool], color: "var(--code-number)" },
]);

const blocks = new MatchDecorator({
	regexp: /\{[#:/@][a-z]+|\{|\}/g,
	decoration: Decoration.mark({ class: "cm-svelte-block" }),
});

export const svelteBlocks = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet;
		constructor(view: EditorView) {
			this.decorations = blocks.createDeco(view);
		}
		update(update: ViewUpdate) {
			this.decorations = blocks.updateDeco(update, this.decorations);
		}
	},
	{ decorations: (plugin) => plugin.decorations },
);

export const theme = EditorView.theme({
	"&": {
		height: "100%",
		fontSize: "13px",
		backgroundColor: "transparent",
		color: "var(--ink)",
	},
	".cm-scroller": {
		fontFamily: "var(--font-mono)",
		lineHeight: "21px",
		padding: "12px 0",
	},
	".cm-content": { paddingRight: "16px" },
	".cm-gutters": {
		backgroundColor: "transparent",
		border: "none",
		color: "color-mix(in srgb, var(--muted) 70%, transparent)",
		paddingLeft: "8px",
	},
	"&.cm-focused": { outline: "none" },
	".cm-cursor": { borderLeftColor: "var(--ink)" },
	".cm-svelte-block, .cm-svelte-block span": { color: "var(--code-keyword)" },
	".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection":
		{
			backgroundColor:
				"color-mix(in srgb, var(--accent) 22%, transparent) !important",
		},
	".cm-type-hover": {
		maxWidth: "460px",
		padding: "8px 10px",
		fontFamily: "var(--font-mono)",
		fontSize: "12px",
		lineHeight: "18px",
	},
	".cm-type-hover pre": { margin: "0", whiteSpace: "pre-wrap" },
	".cm-type-hover p": {
		margin: "6px 0 0",
		color: "var(--muted)",
		fontFamily: "var(--font-sans)",
	},
	".cm-tooltip": {
		border: "1px solid var(--hairline)",
		backgroundColor: "var(--surface)",
		borderRadius: "8px",
	},
});
