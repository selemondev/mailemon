<script lang="ts">
	type FontFormat = "woff2" | "woff" | "truetype" | "opentype";

	let {
		family,
		fallback,
		webFont,
		fontWeight = 400,
		fontStyle = "normal",
	}: {
		/** Name of the web font, such as `Inter`. */
		family: string;
		/** Fonts used where the web font cannot load, in order. The first one is also Outlook's `mso-font-alt`. */
		fallback: readonly [string, ...string[]];
		/** Where the font file is served. Leave it out to use a font already installed on the reader's device. */
		webFont?: { url: string; format: FontFormat };
		/** Weight this font file covers. Defaults to `400`. */
		fontWeight?: number;
		/** Style this font file covers. Defaults to `normal`. */
		fontStyle?: "normal" | "italic";
	} = $props();

	const GENERIC_FAMILIES = [
		"serif",
		"sans-serif",
		"monospace",
		"cursive",
		"fantasy",
		"system-ui",
		"ui-serif",
		"ui-sans-serif",
		"ui-monospace",
		"ui-rounded",
	];

	const cssString = (value: string): string =>
		`"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("<", "\\3c ")}"`;

	const css = $derived.by(() => {
		const source =
			webFont === undefined
				? ""
				: `src:url(${cssString(webFont.url)}) format(${cssString(webFont.format)});`;
		const stack = [family, ...fallback]
			.map((name) => (GENERIC_FAMILIES.includes(name) ? name : cssString(name)))
			.join(",");
		return `@font-face{font-family:${cssString(family)};font-style:${fontStyle};font-weight:${fontWeight};${source}mso-font-alt:${cssString(fallback[0])};}:root{--mailemon-font:${stack};}`;
	});
</script>

<svelte:head>
	{@html `<style>${css}</style>`}
</svelte:head>
