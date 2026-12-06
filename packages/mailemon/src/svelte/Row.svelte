<script lang="ts">
	import type { Snippet } from "svelte";

	let {
		class: className,
		style,
		children,
	}: {
		class?: string;
		style?: string;
		children?: Snippet;
	} = $props();
</script>

<table role="presentation" width="100%" class={className} {style}>
	<tbody>
		<tr>{@render children?.()}</tr>
	</tbody>
</table>
