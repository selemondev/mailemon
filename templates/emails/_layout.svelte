<script lang="ts">
	import { Body, Container, Img, Preview, Section, Spacer, Text } from "mailemon";
	import type { Snippet } from "svelte";

	import type { Brand } from "./_shared.ts";
	import Theme from "./_theme.svelte";

	let {
		title,
		preview,
		brand,
		reason,
		children,
	}: {
		title: string;
		preview: string;
		brand: Brand;
		reason: string;
		children: Snippet;
	} = $props();
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<Theme />
<Preview text={preview} />
<Body label={title}>
	<Section padding="32px 12px">
		<Container padding="48px 44px" class="card">
			{#if brand.logo === undefined}
				<Text class="mark">{brand.name.slice(0, 1)}</Text>
			{:else}
				<Img
					src={brand.logo.src}
					darkSrc={brand.logo.darkSrc}
					alt={brand.name}
					width={brand.logo.width}
					height={brand.logo.height}
				/>
			{/if}
			<Spacer height={32} />
			{@render children()}
		</Container>
		<Container padding="24px 44px 0" class="bare">
			<Text class="fine muted">{reason}</Text>
			<Text class="fine muted flush">{brand.address}</Text>
		</Container>
	</Section>
</Body>
