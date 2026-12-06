<svelte:options css="injected" />

<script lang="ts">
	import { NotOutlook, Outlook, OutlookBackground } from "../../src/svelte/index.js";
</script>

<Outlook><p class="only-outlook">Outlook copy</p></Outlook>
<NotOutlook><p class="modern">Modern copy</p></NotOutlook>
<OutlookBackground src={'https://example.com/hero.png?a=1&b="2"'} color="#123456" width={600}>
	<p class="hero">Hero</p>
</OutlookBackground>
<OutlookBackground src="https://example.com/band.png" color="#654321" width={600} height={200}>
	<p class="hero">Band</p>
</OutlookBackground>

<style>
	.only-outlook {
		color: #222222;
		font-size: 16px;
	}

	.modern {
		color: #333333;
	}

	.hero {
		margin: 0;
	}
</style>
