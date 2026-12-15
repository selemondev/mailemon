# Row

> Non-stacking horizontal table row for Column cells across all viewport widths.

`Row` renders a full-width `<table role="presentation" width="100%"><tbody><tr>...</tr></tbody></table>`. Unlike [`Columns`](/components/columns), [`Column`](/components/column) children inside `Row` stay side by side on narrow screens.

## Usage

```svelte
<script lang="ts">
	import { Column, Row, Text } from "mailemon";
</script>

<Row>
	<Column style="width:140px;vertical-align:top">
		<Text>Order ID</Text>
	</Column>
	<Column style="vertical-align:top">
		<Text>#1042</Text>
	</Column>
</Row>
```

## Props

| Prop       | Type      | Default | Description                             |
| ---------- | --------- | ------- | --------------------------------------- |
| `class`    | `string`  | None    | Extra CSS class names on the `<table>`. |
| `style`    | `string`  | None    | Inline CSS on the `<table>`.            |
| `children` | `Snippet` | None    | `Column` or `<td>` children.            |
