<script lang="ts">
	import Img from "../../src/svelte/Img.svelte";

	let { darkSrc, alt = "Acme", width, height, style }: { darkSrc?: string; alt?: string; width?: number; height?: number; style?: string } = $props();
</script>

<Img src="https://example.com/logo.png?v=1&size=2" {darkSrc} {alt} {width} {height} {style} />
