<svelte:options css="injected" />

<script lang="ts">
	import type { HTMLAnchorAttributes } from "svelte/elements";

	let { class: className, children, ...rest }: HTMLAnchorAttributes = $props();
</script>

<a {...rest} class={["link", className]}>{@render children?.()}</a>

<style>
	.link {
		color: var(--mailemon-accent, #0b5cff);
		text-decoration: underline;
	}
</style>
