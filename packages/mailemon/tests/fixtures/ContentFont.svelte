<script lang="ts">
	import Font from "../../src/svelte/Font.svelte";
	import Text from "../../src/svelte/Text.svelte";

	let { webFont }: { webFont?: { url: string; format: "woff2" } } = $props();
</script>

<Font family="Inter" fallback={["Arial", "Helvetica", "sans-serif"]} {webFont} fontWeight={600} />
<Text>Typeset</Text>
