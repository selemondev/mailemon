<svelte:options css="injected" />

<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<p class="title">{text}</p>

<style>
	.title {
		font-size: 24px;
	}
</style>
