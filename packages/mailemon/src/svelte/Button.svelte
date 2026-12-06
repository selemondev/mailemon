<svelte:options css="injected" />

<script lang="ts">
	import type { Snippet } from "svelte";

	import NotOutlook from "./NotOutlook.svelte";
	import Outlook from "./Outlook.svelte";

	const MAX_FONT_WIDTH = 5;
	const DEFAULT_ACCENT = "#2563eb";
	const DEFAULT_ACCENT_INK = "#fffffe";

	let {
		href,
		paddingX = 20,
		paddingY = 12,
		radius = 4,
		width,
		height,
		target = "_blank",
		vmlBackground = DEFAULT_ACCENT,
		vmlColor = DEFAULT_ACCENT_INK,
		class: className,
		style,
		children,
	}: {
		/** Link the button opens. */
		href: string;
		/** Left and right padding in pixels. */
		paddingX?: number;
		/** Top and bottom padding in pixels. */
		paddingY?: number;
		/** Corner radius in pixels. */
		radius?: number;
		/** Width in pixels. With `height`, classic Outlook gets a rounded VML button. */
		width?: number;
		/** Height in pixels. With `width`, classic Outlook gets a rounded VML button. */
		height?: number;
		/** Link target. */
		target?: string;
		/** Fill of the VML button; VML cannot read CSS tokens or follow dark mode. */
		vmlBackground?: string;
		/** Text colour of the VML button; VML cannot read CSS tokens or follow dark mode. */
		vmlColor?: string;
		class?: string;
		style?: string;
		children: Snippet;
	} = $props();

	const hairSpaces = (pixels: number) => {
		if (pixels <= 0) return { fontWidth: 0, count: 0 };
		const count = Math.ceil(pixels / 2 / MAX_FONT_WIDTH);
		return { fontWidth: pixels / count / 2, count };
	};

	const toPoints = (pixels: number): number => (pixels * 3) / 4;

	const side = $derived(hairSpaces(Math.max(paddingX, 0)));
	const raise = $derived(toPoints(Math.max(paddingY, 0) * 2));
	const spaces = $derived("&#8202;".repeat(side.count));
	const left = $derived(
		`<!--[if mso]><i style="mso-font-width:${side.fontWidth * 100}%;mso-text-raise:${raise}pt" hidden>${spaces}</i><![endif]-->`,
	);
	const right = $derived(
		`<!--[if mso]><i style="mso-font-width:${side.fontWidth * 100}%" hidden>${spaces}&#8203;</i><![endif]-->`,
	);
	const linkStyle = $derived(
		`padding:${paddingY}px ${paddingX}px;border-radius:${radius}px;mso-padding-alt:0px;${style ?? ""}`,
	);
	const vml = $derived(width !== undefined && height !== undefined);
	const arcsize = $derived(
		width === undefined || height === undefined || Math.min(width, height) <= 0
			? 0
			: Math.round((Math.min(radius, Math.min(width, height) / 2) / Math.min(width, height)) * 100),
	);
	const vmlStyle = $derived(`height:${height}px;v-text-anchor:middle;width:${width}px;`);
</script>

{#snippet link(hairSpacing: boolean)}
	<a {href} {target} class={["button", className]} style={linkStyle}
		>{#if hairSpacing}{@html left}{/if}<span class="label" style:mso-text-raise={`${toPoints(paddingY)}pt`}
			>{@render children()}</span
		>{#if hairSpacing}{@html right}{/if}</a
	>
{/snippet}

{#if vml}
	<Outlook
		><v:roundrect
			xmlns:v="urn:schemas-microsoft-com:vml"
			xmlns:w="urn:schemas-microsoft-com:office:word"
			{href}
			style={vmlStyle}
			arcsize={`${arcsize}%`}
			stroke="f"
			fillcolor={vmlBackground}
			><w:anchorlock></w:anchorlock><center
				style={`color:${vmlColor};font-family:sans-serif;font-size:16px;font-weight:bold;`}
				>{@render children()}</center
			></v:roundrect
		></Outlook
	>
	<NotOutlook>{@render link(false)}</NotOutlook>
{:else}
	{@render link(true)}
{/if}

<style>
	.button {
		display: inline-block;
		max-width: 100%;
		font-family: var(
			--mailemon-font,
			-apple-system,
			BlinkMacSystemFont,
			"Segoe UI",
			Roboto,
			Helvetica,
			Arial,
			sans-serif
		);
		font-size: 16px;
		font-weight: bold;
		line-height: 100%;
		color: var(--mailemon-accent-ink, #fffffe);
		text-decoration: none;
		background-color: var(--mailemon-accent, #2563eb);
	}

	.label {
		display: inline-block;
		max-width: 100%;
		line-height: 120%;
	}
</style>
