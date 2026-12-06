<script lang="ts">
	import type { Snippet } from "svelte";

	import { escapeAttribute } from "../core/shell.js";

	let {
		src,
		color,
		width,
		height,
		children,
	}: {
		/** Absolute URL of the background image. */
		src: string;
		/** Colour shown while the image loads and in clients that block images. */
		color: string;
		/** Width in pixels. Classic Outlook needs a fixed width for the VML shape. */
		width: number;
		/** Height in pixels. Leave it out to let the shape grow with its content. */
		height?: number;
		children: Snippet;
	} = $props();

	const size = $derived(
		height === undefined ? `width:${width}px;` : `width:${width}px;height:${height}px;`,
	);
	const fit = $derived(height === undefined ? ' style="mso-fit-shape-to-text:true"' : "");
	const open = $derived(
		`<!--[if mso]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="${size}"><v:fill type="frame" src="${escapeAttribute(src)}" color="${escapeAttribute(color)}"/><v:textbox${fit} inset="0,0,0,0"><![endif]-->`,
	);
</script>

{@html open}
<div
	style:background-color={color}
	style:background-image={`url("${src}")`}
	style:background-position="center"
	style:background-size="cover"
	style:background-repeat="no-repeat"
	style:width={`${width}px`}
	style:max-width="100%"
	style:height={height === undefined ? undefined : `${height}px`}
>
	{@render children()}
</div>
{@html "<!--[if mso]></v:textbox></v:rect><![endif]-->"}
