<svelte:options css="injected" />

<script lang="ts">
	import Button from "./Button.svelte";
	import Title from "./Title.svelte";

	let {
		name,
		items = [],
		showButton = true,
	}: { name: string; items?: string[]; showButton?: boolean } = $props();
</script>

<svelte:head>
	<title>Welcome {name}</title>
</svelte:head>

<table role="presentation" class="wrap">
	<tbody>
		<tr>
			<td>
				<p class="title">Hi {name}</p>
				<Title text="Your account" />
				{#each items as item}
					<p class="item">{item}</p>
				{/each}
				{#if showButton}
					<Button href="https://example.com/start?a=1&amp;b=2">Start</Button>
				{:else}
					<p class="item">No button</p>
				{/if}
			</td>
		</tr>
	</tbody>
</table>

<style>
	.wrap {
		width: 100%;
	}

	.title {
		color: #111111;
	}

	.wrap :where(.item) {
		margin: 0;
	}
</style>
