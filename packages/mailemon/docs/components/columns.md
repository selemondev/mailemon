# Columns

> Fluid multi-column layout that sits side by side on desktop and stacks on narrow screens.

`Columns` arranges [`Column`](/components/column) children side by side on desktop and stacks them vertically on narrow screens. It emits an MSO ghost table so classic Outlook keeps the columns aligned.

Provide either `columns` (with optional `width`) or `widths`, not both.

## Usage

### Equal columns

Set `width` to the inner width of the parent `Container` (container width minus horizontal padding).

```svelte preview
<script lang="ts">
	import { Column, Columns, Container, Heading, Text } from "mailemon";
</script>

<Container width={600} padding="32px 40px">
	<Columns columns={2} width={520} gap={16}>
		<Column>
			<Heading as="h2">Starter</Heading>
			<Text>For small teams.</Text>
		</Column>
		<Column>
			<Heading as="h2">Pro</Heading>
			<Text>For growing organizations.</Text>
		</Column>
	</Columns>
</Container>
```

### Explicit column widths

```svelte
<Columns widths={[180, 324]} gap={16}>
	<Column>
		<Img src="https://example.com/item.png" alt="Item" width={180} height={120} />
	</Column>
	<Column>
		<Heading as="h3">Annual plan</Heading>
		<Text>Billed once per year.</Text>
	</Column>
</Columns>
```

## Props

| Prop       | Type                | Default | Description                                                                                 |
| ---------- | ------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `columns`  | `number`            | `2`     | Number of equal columns. Cannot be combined with `widths`.                                  |
| `width`    | `number`            | `600`   | Total pixel width shared by equal columns. Cannot be combined with `widths`.                |
| `widths`   | `readonly number[]` | —       | Explicit pixel width of each column in order. Cannot be combined with `columns` or `width`. |
| `gap`      | `number`            | `0`     | Space in pixels between side-by-side columns.                                               |
| `class`    | `string`            | —       | Extra CSS class names on the outer table.                                                   |
| `style`    | `string`            | —       | Inline CSS on the outer table.                                                              |
| `children` | `Snippet`           | —       | `Column` children.                                                                          |

## Validation

`Columns` throws a `RangeError` if:

- `columns` is not an integer `>= 1`.
- Any computed or explicit column width is `<= 0`.
- More `Column` children render than slots defined.
