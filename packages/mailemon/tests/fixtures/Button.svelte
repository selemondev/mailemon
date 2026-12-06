<svelte:options css="injected" />

<script lang="ts">
	import type { Snippet } from "svelte";

	let { href, children }: { href: string; children: Snippet } = $props();
</script>

<a {href} class="button">{@render children()}</a>

<style>
	.button {
		display: inline-block;
		padding: 12px 20px;
		color: rgb(255 255 255 / 90%);
		background-color: #0b5cff;
	}

	@media (prefers-color-scheme: dark) {
		.button {
			background-color: #7aa7ff;
		}
	}
</style>
