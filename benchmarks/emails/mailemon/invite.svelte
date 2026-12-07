<script lang="ts">
	import { Body, Button, Container, Img, Link, Text } from "mailemon";

	let {
		inviter,
		team,
		acceptUrl,
		logoUrl,
		helpUrl,
	}: {
		inviter: string;
		team: string;
		acceptUrl: string;
		logoUrl: string;
		helpUrl: string;
	} = $props();
</script>

<Body>
	<Container class="card">
		<Img src={logoUrl} alt={team} width={80} height={24} />
		<Text>{inviter} invited you to the {team} workspace.</Text>
		<Button href={acceptUrl} class="cta">Accept the invite</Button>
		<Text class="muted">Questions? <Link href={helpUrl}>Read the help page</Link>.</Text>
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
