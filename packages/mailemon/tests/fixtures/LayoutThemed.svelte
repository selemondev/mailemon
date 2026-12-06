<svelte:options css="injected" />

<script lang="ts">
	import Body from "../../src/svelte/Body.svelte";
	import Container from "../../src/svelte/Container.svelte";
</script>

<Body>
	<Container><p>Themed</p></Container>
</Body>

<style>
	:global(:root) {
		--mailemon-background: #eeeeee;
		--mailemon-surface: #fafafa;
		--mailemon-ink: #222222;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-background: #101010;
			--mailemon-surface: #1c1c1c;
			--mailemon-ink: #ededed;
		}
	}
</style>
