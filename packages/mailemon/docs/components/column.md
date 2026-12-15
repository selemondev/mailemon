# Column

> Column child inside Columns for responsive stacking or inside Row for fixed horizontal cells.

`Column` adapts its rendered HTML to its parent component:

- Inside [`Columns`](/components/columns), `Column` renders a stackable `display: inline-block` container with a `max-width` slot, an MSO `<td>` wrapper for classic Outlook, and an optional gap spacer.
- Inside [`Row`](/components/row), `Column` renders a plain `<td>`.

## Usage

### Stackable columns

```svelte
<script lang="ts">
	import { Column, Columns, Text } from "mailemon";
</script>

<Columns columns={2} width={520} gap={16}>
	<Column>
		<Text>Left column</Text>
	</Column>
	<Column>
		<Text>Right column</Text>
	</Column>
</Columns>
```

### Non-stacking cells

```svelte
<script lang="ts">
	import { Column, Row, Text } from "mailemon";
</script>

<Row>
	<Column style="width:32px;vertical-align:top">
		<Text>1.</Text>
	</Column>
	<Column style="vertical-align:top">
		<Text>Create a workspace</Text>
	</Column>
</Row>
```

## Props

| Prop       | Type      | Default | Description                                  |
| ---------- | --------- | ------- | -------------------------------------------- |
| `class`    | `string`  | None    | Extra CSS class names on the column element. |
| `style`    | `string`  | None    | Inline CSS on the column element.            |
| `children` | `Snippet` | None    | Column content.                              |
