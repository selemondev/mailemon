<script module lang="ts">
	import { acme, sampleRequest } from "./_shared.ts";
	import type { Brand, SignInRequest } from "./_shared.ts";

	interface Props {
		brand: Brand;
		email: string;
		resetUrl: string;
		expiresInMinutes: number;
		request: SignInRequest;
		locale?: string;
		timeZone?: string;
	}

	export const previewProps: Props = {
		brand: acme,
		email: "ada@example.com",
		resetUrl: "https://example.com/password/reset?token=c93e17b2f05a4d68",
		expiresInMinutes: 60,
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
		resetUrl,
		expiresInMinutes,
		request,
		locale = "en-US",
		timeZone = "UTC",
	}: Props = $props();
</script>

<Layout
	title={`Reset the ${brand.name} password`}
	preview={`Password reset link for ${email}. It expires in ${expiresInMinutes} minutes.`}
	{brand}
	reason={`Sent to ${email} because a password reset was requested for this address.`}
>
	<Heading class="title">Reset the password</Heading>
	<Text class="meta">Requested for {email}</Text>
	<Text class="lede">A password reset was requested for this {brand.name} account.</Text>
	<Button href={resetUrl} paddingX={24} radius={8} style="font-weight:600">Choose a new password</Button>
	<Spacer height={16} />
	<Text class="small muted">
		The link works once and expires in {expiresInMinutes} minutes. The current password keeps working
		until a new one is saved.
	</Text>
	<Spacer height={8} />
	<Details details={requestDetails(request, locale, timeZone)} />
	<Spacer height={24} />
	<Section padding="0 0 0 16px" class="quote">
		<Text class="quiet flush">
			Ignore this email if the reset was not requested. The password stays the same.
		</Text>
	</Section>
	<Spacer height={24} />
	<Text class="small muted flush">
		If the button does not open, paste this address into a browser:
		<Link href={resetUrl} class="quiet address">{resetUrl}</Link>
	</Text>
</Layout>
