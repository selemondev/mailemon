<svelte:options css="injected" />

<script lang="ts">
	import Body from "../../src/svelte/Body.svelte";
	import Column from "../../src/svelte/Column.svelte";
	import Columns from "../../src/svelte/Columns.svelte";
	import Container from "../../src/svelte/Container.svelte";
	import Row from "../../src/svelte/Row.svelte";
	import Section from "../../src/svelte/Section.svelte";
	import Spacer from "../../src/svelte/Spacer.svelte";
</script>

<Body lang="fr" dir="ltr" label="Bienvenue">
	<Container padding="24px 32px">
		<Section padding="16px"><p>Bonjour</p></Section>
		<Spacer height={24} />
		<Columns width={536} gap={16}>
			<Column><p>Gauche</p></Column>
			<Column><p>Droite</p></Column>
		</Columns>
		<Row>
			<Column style="width: 50%;"><p>Cellule</p></Column>
		</Row>
	</Container>
</Body>
