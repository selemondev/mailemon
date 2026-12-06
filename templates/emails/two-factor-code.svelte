<script module lang="ts">
	import { acme, sampleRequest } from "./_shared.ts";
	import type { Brand, SignInRequest } from "./_shared.ts";

	interface Props {
		brand: Brand;
		email: string;
		code: string;
		expiresInMinutes: number;
		request: SignInRequest;
		passwordUrl: string;
		locale?: string;
		timeZone?: string;
	}

	export const previewProps: Props = {
		brand: acme,
		email: "ada@example.com",
		code: "482913",
		expiresInMinutes: 10,
		request: sampleRequest,
		passwordUrl: "https://example.com/settings/password",
	};
</script>

<script lang="ts">
	import { Heading, Link, Section, Spacer, Text } from "mailemon";

	import Details from "./_details.svelte";
	import Layout from "./_layout.svelte";
	import { requestDetails } from "./_shared.ts";

	let {
		brand,
		email,
		code,
		expiresInMinutes,
		request,
		passwordUrl,
		locale = "en-US",
		timeZone = "UTC",
	}: Props = $props();
</script>

<Layout
	title={`${brand.name} sign-in code`}
	preview={`${code} is the ${brand.name} sign-in code. It expires in ${expiresInMinutes} minutes.`}
	{brand}
	reason={`Sent to ${email} because two-step sign-in is on for this account.`}
>
	<Heading class="title">Sign-in code</Heading>
	<Text class="meta">Signing in as {email}</Text>
	<Text class="lede">Enter this code on the {brand.name} sign-in page.</Text>
	<Section padding="20px 16px" class="panel">
		<Text class="code">{code}</Text>
	</Section>
	<Spacer height={16} />
	<Text class="small muted">The code works once and expires in {expiresInMinutes} minutes.</Text>
	<Spacer height={8} />
	<Details details={requestDetails(request, locale, timeZone)} />
	<Spacer height={24} />
	<Text class="small muted flush">
		Not signing in right now? The code is sent only after the correct password is entered.
		<Link href={passwordUrl} class="quiet">Change the password</Link>.
	</Text>
</Layout>
