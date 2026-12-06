<script lang="ts">
	import Heading from "../../src/svelte/Heading.svelte";
	import Hr from "../../src/svelte/Hr.svelte";
	import Link from "../../src/svelte/Link.svelte";
	import Text from "../../src/svelte/Text.svelte";
</script>

<Heading>Welcome</Heading>
<Heading as="h3" class="title" style="color: #333333;">Details</Heading>
<Text>Hello <Link href="https://example.com/?a=1&b=2">your account</Link></Text>
<Text class="note" style="margin: 0;">Small print</Text>
<Link href="https://example.com/new" target="_blank">New tab</Link>
<Hr />
