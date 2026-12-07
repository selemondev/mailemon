<svelte:options css="injected" />

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";

	let { class: className, children, ...rest }: HTMLAttributes<HTMLElement> = $props();
</script>

<code {...rest} class={["code-inline", className]}>{@render children?.()}</code>

<style>
	.code-inline {
		padding: 2px 5px;
		border-radius: 4px;
		background-color: var(--mailemon-code-background, #f1f1f3);
		color: var(--mailemon-ink, #1a1a1a);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
		font-size: 0.875em;
	}
</style>
