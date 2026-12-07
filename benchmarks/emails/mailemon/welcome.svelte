<script lang="ts">
	import { Body, Button, Container, Heading, Hr, Preview, Text } from "mailemon";

	let { name }: { name: string } = $props();
</script>

<Preview text="Welcome to Acme" />
<Body>
	<Container class="card">
		<Heading>Welcome to Acme</Heading>
		<Text>Hi {name}, the Acme account is ready.</Text>
		<Text>Three short steps set up the first workspace.</Text>
		<Button href="https://acme.com" class="cta">Open Acme</Button>
		<Hr />
		<Text class="muted">Replies to this email reach the Acme support team.</Text>
	</Container>
</Body>

<style>
	:global(.card) {
		max-width: 560px;
		padding: 32px;
		background: #ffffff;
	}

	:global(.cta) {
		padding: 12px 20px;
		border-radius: 8px;
		background: #111111;
		color: #ffffff;
	}

	:global(.muted) {
		color: #6b7280;
		font-size: 13px;
	}
</style>
