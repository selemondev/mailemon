<script lang="ts">
	import type { ComponentProps } from "svelte";

	import Column from "../../src/svelte/Column.svelte";
	import Columns from "../../src/svelte/Columns.svelte";
	import Row from "../../src/svelte/Row.svelte";

	let {
		layout,
		items,
		nested = false,
	}: {
		layout: ComponentProps<typeof Columns>;
		items: string[];
		nested?: boolean;
	} = $props();
</script>

<Columns {...layout}>
	{#each items as item (item)}
		<Column>
			<p>{item}</p>
			{#if nested}
				<Row><Column><p>Inner {item}</p></Column></Row>
			{/if}
		</Column>
	{/each}
</Columns>
