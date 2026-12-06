<svelte:options css="injected" />

<script lang="ts">
	let { rows }: { rows: number[] } = $props();
</script>

<table role="presentation">
	<tbody>
		{#each rows as row}
			<tr><td class="cell">{row}</td></tr>
		{/each}
	</tbody>
</table>

<style>
	.cell {
		padding: 4px;
	}
</style>
