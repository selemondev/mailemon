<script lang="ts">
	import { CodeBlock, NotOutlook, NotPlaintext, Outlook } from "../../src/index.ts";

	let { code }: { code: string } = $props();
</script>

<p>Try this 👩‍💻</p>
<Outlook><CodeBlock code="outlookOnly()" lang="ts" /></Outlook>
<NotPlaintext><CodeBlock code="htmlOnly()" lang="ts" /></NotPlaintext>
<NotOutlook><CodeBlock {code} lang="ts" /></NotOutlook>
<CodeBlock code="run()" lang="ts" />
<p>End</p>
