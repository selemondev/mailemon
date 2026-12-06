<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		padding,
		class: className,
		style,
		children,
	}: {
		/** CSS padding on the inner cell, for example `24px 32px`. Outlook ignores padding on tables. */
		padding?: string;
		class?: string;
		style?: string;
		children?: Snippet;
	} = $props();
</script>

<table role="presentation" width="100%" class={className} {style}>
	<tbody>
		<tr>
			<td style:padding>{@render children?.()}</td>
		</tr>
	</tbody>
</table>
