<script lang="ts">
	import type { Snippet } from "svelte";

	let { children }: { children: Snippet } = $props();
</script>

<mailemon-outlook>{@render children()}</mailemon-outlook>
