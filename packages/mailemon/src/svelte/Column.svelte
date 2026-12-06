<svelte:options css="injected" />

<script lang="ts">
	import type { Snippet } from "svelte";

	import { takeColumnSlot } from "./Columns.svelte";
	import NotOutlook from "./NotOutlook.svelte";

	let {
		class: className,
		style,
		children,
	}: {
		class?: string;
		style?: string;
		children?: Snippet;
	} = $props();

	const slot = takeColumnSlot();
	const gap = slot === undefined || slot.first ? 0 : slot.gap;
	const outlookOpen =
		slot === undefined
			? ""
			: `<!--[if mso]>${gap > 0 ? `<td style="width:${gap}px;"></td>` : ""}<td style="width:${slot.width}px;" valign="top"><![endif]-->`;
</script>

{#if slot === undefined}
	<td class={className} {style}>{@render children?.()}</td>
{:else}
	{@html outlookOpen}
	{#if gap > 0}
		<NotOutlook><div class="gap" style:width={`${gap}px`}></div></NotOutlook>
	{/if}
	<div class={["column", className]} {style} style:max-width={`${slot.width}px`}>
		{@render children?.()}
	</div>
	{@html "<!--[if mso]></td><![endif]-->"}
{/if}

<style>
	.gap {
		display: inline-block;
	}

	.column {
		display: inline-block;
		width: 100%;
		vertical-align: top;
		font-size: medium;
	}
</style>
