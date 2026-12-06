<svelte:options css="injected" />

<script lang="ts">
	import Img from "../../src/svelte/Img.svelte";
	import Link from "../../src/svelte/Link.svelte";
	import Text from "../../src/svelte/Text.svelte";
</script>

<Text>Body</Text>
<Link href="https://example.com">Link</Link>
<Img src="https://example.com/logo.png" darkSrc="https://example.com/logo-dark.png" alt="Acme" width={120} height={40} />

<style>
	:global(:root) {
		--mailemon-ink: #222222;
		--mailemon-accent: #0b5cff;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-ink: #eeeeee;
			--mailemon-accent: #7aa7ff;
		}
	}
</style>
