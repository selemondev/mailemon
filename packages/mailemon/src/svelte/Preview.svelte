<svelte:options css="injected" />

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";

	import { previewContent } from "./preview-text.js";

	let {
		text,
		class: className,
		style,
		...rest
	}: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
		/** Text the inbox shows after the subject line. Cut at 200 characters. */
		text: string;
	} = $props();

	const content = $derived(previewContent(text));
</script>

<div
	{...rest}
	class={["preview", className]}
	style={`mso-hide:all;${style ?? ""}`}
	data-skip-in-text>{content}</div
>

<style>
	.preview {
		display: none;
		overflow: hidden;
		max-width: 0;
		max-height: 0;
		font-size: 1px;
		line-height: 1px;
		opacity: 0;
	}
</style>
