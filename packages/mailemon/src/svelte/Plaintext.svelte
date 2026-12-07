<script lang="ts">
	import type { Snippet } from "svelte";

	import { TEXT_ONLY } from "../core/outputs.js";

	let { children }: { children: Snippet } = $props();
</script>

<div {...{ [TEXT_ONLY]: "" }}>{@render children()}</div>
