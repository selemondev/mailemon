<svelte:options css="injected" />

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";

	let { class: className, children, ...rest }: HTMLAttributes<HTMLParagraphElement> = $props();
</script>

<p {...rest} class={["text", className]}>{@render children?.()}</p>

<style>
	.text {
		margin: 0 0 16px;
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
		font-size: 16px;
		line-height: 24px;
		color: var(--mailemon-ink, #1a1a1a);
	}
</style>
