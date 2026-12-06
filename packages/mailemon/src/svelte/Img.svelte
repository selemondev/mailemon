<svelte:options css="injected" />

<script lang="ts">
	import NotOutlook from "./NotOutlook.svelte";

	let {
		src,
		alt,
		width,
		height,
		darkSrc,
		class: className,
		style,
	}: {
		/** Absolute URL of the image. */
		src: string;
		/** Text shown when images are blocked and read by screen readers. Use `""` for a decorative image. */
		alt: string;
		/** Width in pixels, written as an attribute and as CSS. */
		width?: number;
		/** Height in pixels, written as an attribute and as CSS. */
		height?: number;
		/** Image shown instead of `src` in dark mode in Apple Mail, Outlook.com and the Outlook apps. */
		darkSrc?: string;
		class?: string;
		style?: string;
	} = $props();

	const sizeStyle = $derived(
		[
			width === undefined ? "" : `width:${width}px;`,
			height === undefined ? "" : `height:${height}px;`,
		].join(""),
	);
	const fullStyle = $derived(`${sizeStyle}${style ?? ""}` || undefined);
</script>

{#if darkSrc === undefined}
	<img class={["image", className]} {src} {alt} {width} {height} style={fullStyle} />
{:else}
	<div class="swap">
		<img
			class={["image", "light-image", className]}
			{src}
			{alt}
			{width}
			{height}
			style={fullStyle}
		/>
		<NotOutlook>
			<img
					class={["image", "dark-image", className]}
				src={darkSrc}
				{alt}
				{width}
				{height}
				style={fullStyle}
			/>
		</NotOutlook>
	</div>
{/if}

<style>
	.image {
		display: block;
		border: 0;
		outline: none;
		text-decoration: none;
	}

	.swap {
		color: var(--mailemon-ink, #1a1a1a);
	}

	.dark-image {
		display: none;
	}

	@media (prefers-color-scheme: dark) {
		.light-image {
			display: none;
		}

		.dark-image {
			display: block;
		}
	}

	:global([data-ogsc]) .light-image {
		display: none;
	}

	:global([data-ogsc]) .dark-image {
		display: block;
	}
</style>
