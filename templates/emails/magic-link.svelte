<script module lang="ts">
	import { acme, sampleRequest } from "./_shared.ts";
	import type { Brand, SignInRequest } from "./_shared.ts";

	interface Props {
		brand: Brand;
		email: string;
		signInUrl: string;
		expiresInMinutes: number;
		request: SignInRequest;
		locale?: string;
		timeZone?: string;
	}

	export const previewProps: Props = {
		brand: acme,
		email: "ada@example.com",
		signInUrl: "https://example.com/sign-in/verify?token=8f2c41d07a9e4b3c",
		expiresInMinutes: 15,
		request: sampleRequest,
	};
</script>

<script lang="ts">
	import { Button, Heading, Link, Section, Spacer, Text } from "mailemon";

	import Details from "./_details.svelte";
	import Layout from "./_layout.svelte";
	import { requestDetails } from "./_shared.ts";

	let {
		brand,
		email,
		signInUrl,
		expiresInMinutes,
		request,
		locale = "en-US",
		timeZone = "UTC",
	}: Props = $props();
</script>

<Layout
	title={`Sign in to ${brand.name}`}
	preview={`Sign-in link for ${email}. It works once and expires in ${expiresInMinutes} minutes.`}
	{brand}
	reason={`Sent to ${email} because a sign-in link was requested for this address.`}
>
	<Heading class="title">Sign in to {brand.name}</Heading>
	<Text class="meta">Requested for {email}</Text>
	<Text class="lede">The link below signs in to {brand.name}.</Text>
	<Button href={signInUrl} paddingX={24} radius={8} style="font-weight:600">Sign in to {brand.name}</Button>
	<Spacer height={16} />
	<Text class="small muted">The link works once and expires in {expiresInMinutes} minutes.</Text>
	<Spacer height={8} />
	<Details details={requestDetails(request, locale, timeZone)} />
	<Spacer height={24} />
	<Section padding="0 0 0 16px" class="quote">
		<Text class="quiet flush">
			Ignore this email if the sign-in was not requested. Nobody can sign in without the link.
		</Text>
	</Section>
	<Spacer height={24} />
	<Text class="small muted flush">
		If the button does not open, paste this address into a browser:
		<Link href={signInUrl} class="quiet address">{signInUrl}</Link>
	</Text>
</Layout>
