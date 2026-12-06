<svelte:options css="injected" />

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";

	let { class: className, ...rest }: HTMLAttributes<HTMLHRElement> = $props();
</script>

<hr {...rest} class={["rule", className]} />

<style>
	.rule {
		width: 100%;
		margin: 24px 0;
		border: none;
		border-top: 1px solid var(--mailemon-border, #e5e5e5);
	}
</style>
