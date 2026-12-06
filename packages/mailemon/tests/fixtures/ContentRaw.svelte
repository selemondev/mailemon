<script lang="ts">
	import Raw from "../../src/svelte/Raw.svelte";
	import Text from "../../src/svelte/Text.svelte";

	let { html }: { html: string } = $props();
</script>

<Text>Before</Text>
<Raw {html} />
<Text>After</Text>
