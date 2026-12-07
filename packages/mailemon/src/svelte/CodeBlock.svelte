<script lang="ts">
	import type { BundledLanguage, BundledTheme } from "shiki";
	import type { HTMLAttributes } from "svelte/elements";

	import { CODE_BLOCK_CLASS } from "./code-blocks.js";

	let {
		code,
		lang,
		themes = { light: "github-light", dark: "github-dark" },
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLPreElement>, "children"> & {
		/** Source code to highlight. */
		code: string;
		/** Language of the code, any shiki bundled language. */
		lang: BundledLanguage;
		/** shiki themes for light and dark mode. Defaults to GitHub Light and GitHub Dark. */
		themes?: { light: BundledTheme; dark: BundledTheme };
	} = $props();
</script>

<pre
	class={[CODE_BLOCK_CLASS, className]}
	{...rest}
	data-mailemon-code={JSON.stringify({ code, lang, themes })}></pre>
