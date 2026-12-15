# Heading

> Email heading element from h1 to h6 with fixed pixel sizes, line heights, and theme tokens.

`Heading` renders an `<h1>` through `<h6>` element with `700` font weight, `16px` bottom margin, and theme typography tokens.

## Usage

```svelte
<script lang="ts">
	import { Heading, Text } from "mailemon";
</script>

<Heading>Welcome to Acme</Heading>
<Text>Your account is ready.</Text>

<Heading as="h2">First steps</Heading>
<Text>Create a project and invite teammates.</Text>
```

## Props

| Prop      | Type                                           | Default | Description                                                          |
| --------- | ---------------------------------------------- | ------- | -------------------------------------------------------------------- |
| `as`      | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6"` | `"h1"`  | HTML heading tag.                                                    |
| `...rest` | `HTMLAttributes<HTMLHeadingElement>`           | None    | Standard heading attributes (`class`, `style`, `id`) and `children`. |

## Default scale

| Level | Font size | Line height |
| ----- | --------- | ----------- |
| `h1`  | `32px`    | `40px`      |
| `h2`  | `24px`    | `32px`      |
| `h3`  | `20px`    | `28px`      |
| `h4`  | `18px`    | `26px`      |
| `h5`  | `16px`    | `24px`      |
| `h6`  | `14px`    | `20px`      |

## CSS tokens

- `--mailemon-font`
- `--mailemon-ink` (default `#1a1a1a`)
