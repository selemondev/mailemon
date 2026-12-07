<script lang="ts">
	import { Body, CodeInline, Container, Img, Link, Markdown, NotPlaintext, Plaintext, Text, WithUrl } from "../../src/index.ts";
</script>

<Body label="Extras">
	<Container>
		<Text>Run <CodeInline>bunx mailemon dev</CodeInline> to start.</Text>
		<Markdown source={"## Changelog\n\n- Added **dark mode**\n- See [the docs](https://example.com/docs)\n\n> Quoted\n\n| a | b |\n|---|---|\n| 1 | 2 |"} />
		<Plaintext><Text>View this email online: https://example.com/view</Text></Plaintext>
		<NotPlaintext><Text>Decorative line for HTML only</Text></NotPlaintext>
		<WithUrl base="https://cdn.example.com/images/" parameters="utm_source=email&utm_campaign=welcome">
			<Img src="hero.png" alt="Hero" width={600} />
			<Link href="https://example.com/shop?ref=1#top">Shop</Link>
			<Link href="mailto:help@example.com">Mail</Link>
			<Link href={"{{ unsubscribe_url }}"}>Unsubscribe</Link>
		</WithUrl>
	</Container>
</Body>
