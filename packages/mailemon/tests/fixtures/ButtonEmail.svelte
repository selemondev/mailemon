<svelte:options css="injected" />

<script lang="ts">
	import Button from "../../src/svelte/Button.svelte";

	let {
		href = "https://example.com/start",
		paddingX,
		paddingY,
		radius,
		width,
		height,
		label = "Start",
	}: {
		href?: string;
		paddingX?: number;
		paddingY?: number;
		radius?: number;
		width?: number;
		height?: number;
		label?: string;
	} = $props();
</script>

<Button {href} {paddingX} {paddingY} {radius} {width} {height}>{label}</Button>

<style>
	:global(:root) {
		--mailemon-accent: #0b5cff;
		--mailemon-accent-ink: #fffffe;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-accent: #7aa7ff;
			--mailemon-accent-ink: #101010;
		}
	}
</style>
