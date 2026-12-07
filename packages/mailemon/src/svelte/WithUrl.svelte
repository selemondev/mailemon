<script lang="ts">
	import type { Snippet } from "svelte";

	import { URL_BASE, URL_PARAMETERS, URL_SCOPE } from "../core/urls.js";

	let {
		base,
		parameters,
		children,
	}: {
		/** URL written in front of every relative link and image path inside, such as `https://cdn.example.com/images`. */
		base?: string;
		/** Query string added to every link and image URL inside, without the leading `?`, such as `utm_source=email&utm_campaign=welcome`. */
		parameters?: string;
		children: Snippet;
	} = $props();
</script>

<div {...{ [URL_SCOPE]: "", [URL_BASE]: base, [URL_PARAMETERS]: parameters }}>{@render children()}</div>
