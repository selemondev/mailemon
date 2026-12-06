<svelte:options css="injected" />

<script lang="ts">
	import type { Snippet } from "svelte";

	import type { TextDirection } from "../core/types.js";
	import { documentSettings } from "./document.js";

	const settings = documentSettings();

	let {
		lang = settings.lang,
		dir = settings.dir,
		label,
		class: className,
		style,
		children,
	}: {
		/** Language of the content. Defaults to the `lang` render option, because clients strip `lang` from `<html>`. */
		lang?: string;
		/** Text direction of the content. Defaults to the `dir` render option. */
		dir?: TextDirection;
		/** Accessible name of the email, read by screen readers as the article label. */
		label?: string;
		class?: string;
		style?: string;
		children?: Snippet;
	} = $props();
</script>

<table role="presentation" width="100%" class={className} {style}>
	<tbody>
		<tr>
			<td class="page">
				<div role="article" aria-roledescription="email" aria-label={label} {lang} {dir}>
					{@render children?.()}
				</div>
			</td>
		</tr>
	</tbody>
</table>

<style>
	.page {
		background-color: var(--mailemon-background, #f4f4f5);
		color: var(--mailemon-ink, #1a1a1a);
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
	}
</style>
