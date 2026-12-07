# Row

> Full-width presentation table row whose Column children stay on one horizontal line.

`Row` renders `<table role="presentation" width="100%"><tbody><tr>...</tr></tbody></table>`. Unlike [`Columns`](/components/columns), cells inside `Row` never stack on mobile screens.

## Usage

```svelte preview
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

| Prop       | Type      | Default | Description                         |
| ---------- | --------- | ------- | ----------------------------------- |
| `class`    | `string`  | —       | Extra CSS class names on the table. |
| `style`    | `string`  | —       | Inline CSS on the table.            |
| `children` | `Snippet` | —       | `Column` or `<td>` children.        |
