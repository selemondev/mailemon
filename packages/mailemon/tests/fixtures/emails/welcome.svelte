<script module lang="ts">
	export const previewProps = { name: "Ada" };
</script>

<script lang="ts">
	import Header from "./_partials/Header.svelte";

	let { name }: { name: string } = $props();
</script>

<Header />
<p class="greeting">Welcome, {name}</p>

<style>
	.greeting {
		color: #222222;
	}
</style>
