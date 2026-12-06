<script lang="ts">
	import { Column, Row, Section, Text } from "mailemon/svelte";

	import type { Detail } from "./_shared.ts";

	let { details }: { details: readonly Detail[] } = $props();
</script>

<Section padding="12px 16px" class="panel">
	{#each details as detail (detail.term)}
		<Row>
			<Column style="width:112px;padding:4px 16px 4px 0;vertical-align:top">
				<Text class="small muted flush">{detail.term}</Text>
			</Column>
			<Column style="padding:4px 0;vertical-align:top">
				<Text class="small flush">{detail.description}</Text>
			</Column>
		</Row>
	{/each}
</Section>
