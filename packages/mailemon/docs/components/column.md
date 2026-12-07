# Column

> Column cell that adapts to Columns (stackable) or Row (fixed horizontal cell).

`Column` changes its markup based on its parent:

- Inside [`Columns`](/components/columns), it renders a stackable `display: inline-block` block with an MSO `<td>` wrapper and optional gap spacer.
- Inside [`Row`](/components/row) (outside `Columns`), it renders a plain `<td>`.

## Usage

### Inside `Columns` (stackable)

```svelte preview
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

### Inside `Row` (non-stacking)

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

| Prop       | Type      | Default | Description            |
| ---------- | --------- | ------- | ---------------------- |
| `class`    | `string`  | —       | Extra CSS class names. |
| `style`    | `string`  | —       | Inline CSS.            |
| `children` | `Snippet` | —       | Column content.        |
