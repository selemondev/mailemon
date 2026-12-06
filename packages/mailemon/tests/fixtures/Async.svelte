<svelte:options css="injected" />

<script lang="ts">
	let { load }: { load: () => Promise<string> } = $props();

	const message = $derived(await load());
</script>

<p class="message">{message}</p>

<style>
	.message {
		color: #222222;
	}
</style>
