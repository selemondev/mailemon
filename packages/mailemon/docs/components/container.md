# Container

> Centered max-width email container with a fixed-width ghost table for classic Outlook.

`Container` centers email content up to `width` pixels. Classic Outlook ignores `max-width`, so `Container` wraps its table in an MSO conditional table of that exact pixel width.

## Usage

```svelte preview
<script lang="ts">
	import { Container, Heading, Text } from "mailemon";
</script>

<Container width={600} padding="40px 36px">
	<Heading>Invoice #1042</Heading>
	<Text>Amount due: $49.00</Text>
</Container>
```

### Narrow footer container

```svelte
<Container width={600} padding="24px 36px 0" style="background-color:transparent">
	<Text>You received this email because you have an Acme account.</Text>
</Container>
```

## Props

| Prop       | Type      | Default | Description                                               |
| ---------- | --------- | ------- | --------------------------------------------------------- |
| `width`    | `number`  | `600`   | Maximum width in pixels (fixed width in classic Outlook). |
| `padding`  | `string`  | —       | CSS padding on the inner `<td>`, such as `"24px 32px"`.   |
| `class`    | `string`  | —       | Extra CSS class names on the inner table.                 |
| `style`    | `string`  | —       | Inline CSS on the inner table.                            |
| `children` | `Snippet` | —       | Container content.                                        |

## CSS tokens

- `--mailemon-surface` (default `#fffffe`)
