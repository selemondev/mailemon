<svelte:options css="injected" />

<script lang="ts">
	import { Marked } from "marked";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		source,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
		/** Markdown text, with GitHub tables, task lists and strikethrough. HTML inside it is written as is, so pass trusted text only. */
		source: string;
	} = $props();

	const parser = new Marked({ gfm: true });

	const html = $derived(parser.parse(source, { async: false }));
</script>

<div {...rest} class={["markdown", className]}>{@html html}</div>

<style>
	.markdown :global(:is(p, li, td, th, blockquote, h1, h2, h3, h4, h5, h6)) {
		font-family: var(
			--mailemon-font,
			-apple-system,
			BlinkMacSystemFont,
			"Segoe UI",
			Roboto,
			Helvetica,
			Arial,
			sans-serif
		);
		color: var(--mailemon-ink, #1a1a1a);
	}

	.markdown :global(p) {
		margin: 0 0 16px;
		font-size: 16px;
		line-height: 24px;
	}

	.markdown :global(:is(h1, h2, h3, h4, h5, h6)) {
		margin: 0 0 16px;
		font-weight: 700;
	}

	.markdown :global(h1) {
		font-size: 32px;
		line-height: 40px;
	}

	.markdown :global(h2) {
		font-size: 24px;
		line-height: 32px;
	}

	.markdown :global(h3) {
		font-size: 20px;
		line-height: 28px;
	}

	.markdown :global(h4) {
		font-size: 18px;
		line-height: 26px;
	}

	.markdown :global(:is(h5, li, td, th)) {
		font-size: 16px;
		line-height: 24px;
	}

	.markdown :global(h6) {
		font-size: 14px;
		line-height: 20px;
	}

	.markdown :global(a) {
		color: var(--mailemon-accent, #0b5cff);
		text-decoration: underline;
	}

	.markdown :global(:is(ul, ol)) {
		margin: 0 0 16px;
		padding: 0 0 0 24px;
	}

	.markdown :global(li) {
		margin: 0 0 8px;
	}

	.markdown :global(blockquote) {
		margin: 0 0 16px;
		padding: 0 0 0 16px;
		border-left: 3px solid var(--mailemon-border, #e5e5e5);
	}

	.markdown :global(code) {
		padding: 2px 5px;
		border-radius: 4px;
		background-color: var(--mailemon-code-background, #f1f1f3);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
		font-size: 0.875em;
	}

	.markdown :global(pre) {
		margin: 0 0 16px;
		padding: 16px;
		border-radius: 6px;
		background-color: var(--mailemon-code-background, #f1f1f3);
		color: var(--mailemon-ink, #1a1a1a);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
		font-size: 14px;
		line-height: 20px;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.markdown :global(pre code) {
		padding: 0;
		background-color: transparent;
		font-size: 14px;
	}

	.markdown :global(hr) {
		margin: 24px 0;
		border: none;
		border-top: 1px solid var(--mailemon-border, #e5e5e5);
	}

	.markdown :global(img) {
		max-width: 100%;
		height: auto;
		border: 0;
	}

	.markdown :global(table) {
		width: 100%;
		margin: 0 0 16px;
		border-collapse: collapse;
	}

	.markdown :global(:is(td, th)) {
		padding: 8px 12px 8px 0;
		border-bottom: 1px solid var(--mailemon-border, #e5e5e5);
		text-align: left;
	}
</style>
