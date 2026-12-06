<script lang="ts">
	import type { Snippet } from "svelte";

	let { children }: { children: Snippet } = $props();
</script>

<mailemon-not-outlook>{@render children()}</mailemon-not-outlook>
