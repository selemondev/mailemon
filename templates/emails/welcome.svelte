<script module lang="ts">
	import { acme } from "./_shared.ts";
	import type { Brand } from "./_shared.ts";

	interface Props {
		brand: Brand;
		name: string;
		email: string;
		startUrl: string;
	}

	export const previewProps: Props = {
		brand: acme,
		name: "Ada",
		email: "ada@example.com",
		startUrl: "https://example.com/start",
	};
</script>

<script lang="ts">
	import { Button, Column, Heading, Row, Spacer, Text } from "mailemon";

	import Layout from "./_layout.svelte";

	let { brand, name, email, startUrl }: Props = $props();

	const steps = $derived([
		{ title: "Create a project", body: "Projects keep tasks, files and due dates together." },
		{ title: "Invite the team", body: "Teammates join from an email invite." },
		{ title: "Install the apps", body: `${brand.name} runs on macOS, Windows, iOS and Android.` },
	]);
</script>

<Layout
	title={`Welcome to ${brand.name}`}
	preview={`The ${brand.name} account for ${email} is ready. Three steps set up the first workspace.`}
	{brand}
	reason={`Sent to ${email} after the ${brand.name} account was created.`}
>
	<Heading class="title">Welcome to {brand.name}</Heading>
	<Text class="meta">Account ready for {email}</Text>
	<Text class="lede">Hi {name}, the {brand.name} account is ready.</Text>
	<Text>Three short steps set up the first workspace.</Text>
	<Button href={startUrl} paddingX={24} radius={8} style="font-weight:600">Open {brand.name}</Button>
	<Spacer height={40} />
	<Heading as="h2" class="subtitle">Three first steps</Heading>
	{#each steps as step, index (step.title)}
		<Row>
			<Column style="width:32px;padding:8px 0;vertical-align:top">
				<Text class="muted strong flush">{index + 1}</Text>
			</Column>
			<Column style="padding:8px 0;vertical-align:top">
				<Text class="strong flush">{step.title}</Text>
				<Text class="small muted flush">{step.body}</Text>
			</Column>
		</Row>
	{/each}
	<Spacer height={24} />
	<Text class="small muted flush">Replies to this email reach the {brand.name} support team.</Text>
</Layout>
