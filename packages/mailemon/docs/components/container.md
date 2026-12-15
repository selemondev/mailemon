# Container

> Centered email container with max-width and a fixed-width MSO table for classic Outlook.

`Container` centers email content up to `width` pixels and styles its surface with `--mailemon-surface`. Classic Outlook ignores `max-width`, so `Container` wraps its table in an MSO conditional table of the exact pixel `width`. Place `Container` inside [`Section`](/components/section) for full-width outer padding or bands.

## Usage

```svelte
<script lang="ts">
	import { Container, Heading, Text } from "mailemon";
</script>

<Container width={600} padding="40px 36px">
	<Heading>Invoice #1042</Heading>
	<Text>Amount due: $49.00</Text>
</Container>
```

### Transparent footer container

```svelte
<Container width={600} padding="24px 36px 0" style="background-color:transparent">
	<Text>Sent by Acme Billing.</Text>
</Container>
```

## Props

| Prop       | Type      | Default | Description                                                       |
| ---------- | --------- | ------- | ----------------------------------------------------------------- |
| `width`    | `number`  | `600`   | Maximum pixel width, also used as fixed width in classic Outlook. |
| `padding`  | `string`  | None    | CSS padding on the inner `<td>`, such as `"24px 32px"`.           |
| `class`    | `string`  | None    | Extra CSS class names on the inner `<table>`.                     |
| `style`    | `string`  | None    | Inline CSS on the inner `<table>`.                                |
| `children` | `Snippet` | None    | Container content.                                                |

## CSS tokens

- `--mailemon-surface` (default `#fffffe`)
