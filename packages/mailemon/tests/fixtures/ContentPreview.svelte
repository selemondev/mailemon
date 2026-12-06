<script lang="ts">
	import Preview from "../../src/svelte/Preview.svelte";
	import Text from "../../src/svelte/Text.svelte";

	let { text }: { text: string } = $props();
</script>

<Preview {text} />
<Text>Body copy</Text>
