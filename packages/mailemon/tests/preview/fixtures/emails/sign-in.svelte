<script module lang="ts">
	export const previewProps = { name: "Ada", code: "482 913" };
</script>

<script lang="ts">
	import Body from "../../../../src/svelte/Body.svelte";
	import Button from "../../../../src/svelte/Button.svelte";
	import Container from "../../../../src/svelte/Container.svelte";
	import Heading from "../../../../src/svelte/Heading.svelte";
	import Hr from "../../../../src/svelte/Hr.svelte";
	import Preview from "../../../../src/svelte/Preview.svelte";
	import Text from "../../../../src/svelte/Text.svelte";
	import Footer from "./_partials/Footer.svelte";

	let { name, code }: { name: string; code: string } = $props();
</script>

<svelte:head>
	<title>Your Lemonade sign-in code</title>
</svelte:head>

<Preview text={`Use ${code} to sign in to Lemonade.`} />
<Body label="Lemonade sign-in code">
	<Container padding="32px">
		<Heading>Sign in to Lemonade</Heading>
		<Text>Hi {name}, use this code to finish signing in. It expires in 10 minutes.</Text>
		<p class="code">{code}</p>
		<Button href="https://example.com/sign-in">Open Lemonade</Button>
		<Hr />
		<Footer />
	</Container>
</Body>

<style>
	:global(:root) {
		--mailemon-background: #f4f4f0;
		--mailemon-surface: #fffffe;
		--mailemon-ink: #1c1c1a;
		--mailemon-muted: #5c5c57;
		--mailemon-accent: #1f6f43;
		--mailemon-accent-ink: #fffffe;
		--mailemon-border: #e2e2dc;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-background: #121211;
			--mailemon-surface: #1c1c1a;
			--mailemon-ink: #f2f2ee;
			--mailemon-muted: #b4b4ac;
			--mailemon-accent: #7fd1a1;
			--mailemon-accent-ink: #0e2318;
			--mailemon-border: #33332f;
		}
	}

	.code {
		margin: 0 0 24px;
		font-size: 32px;
		letter-spacing: 4px;
		color: var(--mailemon-ink);
	}
</style>
