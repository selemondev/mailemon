<script lang="ts">
	import type { BundledLanguage } from "shiki";

	import CodeBlock from "../../src/svelte/CodeBlock.svelte";

	let { code, lang = "ts" }: { code: string; lang?: BundledLanguage } = $props();
</script>

<CodeBlock {code} {lang} />
