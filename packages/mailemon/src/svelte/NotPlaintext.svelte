<script lang="ts">
	import type { Snippet } from "svelte";

	import { HTML_ONLY } from "../core/outputs.js";

	let { children }: { children: Snippet } = $props();
</script>

<div {...{ [HTML_ONLY]: "" }}>{@render children()}</div>
