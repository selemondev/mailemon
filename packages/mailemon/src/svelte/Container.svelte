<svelte:options css="injected" />

<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		width = 600,
		padding,
		class: className,
		style,
		children,
	}: {
		/** Largest width in pixels. Classic Outlook ignores `max-width`, so it gets a table of this fixed width. */
		width?: number;
		/** CSS padding on the inner cell, for example `24px 32px`. Outlook ignores padding on tables. */
		padding?: string;
		class?: string;
		style?: string;
		children?: Snippet;
	} = $props();

	const outlookOpen = $derived(
		`<!--[if mso]><table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="width:${width}px;"><tr><td><![endif]-->`,
	);
</script>

{@html outlookOpen}
<table
	role="presentation"
	align="center"
	width="100%"
	class={["container", className]}
	{style}
	style:max-width={`${width}px`}
>
	<tbody>
		<tr>
			<td style:padding>{@render children?.()}</td>
		</tr>
	</tbody>
</table>
{@html "<!--[if mso]></td></tr></table><![endif]-->"}

<style>
	.container {
		width: 100%;
		background-color: var(--mailemon-surface, #fffffe);
	}
</style>
