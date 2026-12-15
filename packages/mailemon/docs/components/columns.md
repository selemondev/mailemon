# Columns

> Multi-column layout that displays side by side on desktop and stacks on narrow screens.

`Columns` arranges [`Column`](/components/column) children side by side on desktop and stacks them vertically on narrow screens. It emits an MSO conditional table so classic Outlook aligns columns at fixed pixel widths.

Pass either `columns` (with optional `width`) or `widths`. For columns that stay side by side at every viewport width, use [`Row`](/components/row).

## Usage

### Equal columns

Set `width` to the inner pixel width of the enclosing [`Container`](/components/container) (container width minus horizontal padding):

```svelte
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

### Explicit widths

Pass `widths` to assign each column an exact pixel width in order:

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

| Prop       | Type                | Default | Description                                                                        |
| ---------- | ------------------- | ------- | ---------------------------------------------------------------------------------- |
| `columns`  | `number`            | `2`     | Number of equal columns. Cannot be combined with `widths`.                         |
| `width`    | `number`            | `600`   | Total pixel width shared by equal columns. Cannot be combined with `widths`.       |
| `widths`   | `readonly number[]` | None    | Pixel width of each column in order. Cannot be combined with `columns` or `width`. |
| `gap`      | `number`            | `0`     | Horizontal space in pixels between columns.                                        |
| `class`    | `string`            | None    | Extra CSS class names on the outer `<table>`.                                      |
| `style`    | `string`            | None    | Inline CSS on the outer `<table>`.                                                 |
| `children` | `Snippet`           | None    | `Column` children.                                                                 |

## Range errors

`Columns` throws a `RangeError` when:

- `columns` is not an integer of `1` or greater.
- Any computed or explicit column width is `0` or less.
- More `Column` children render than slots declared.
