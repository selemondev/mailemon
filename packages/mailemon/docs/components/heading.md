# Heading

> Email heading element (h1 through h6) styled with --mailemon-font and --mailemon-ink.

`Heading` renders an `<h1>` through `<h6>` element with consistent email font sizes, line heights and bold weight.

## Usage

```svelte preview
<script lang="ts">
	import { Heading, Text } from "mailemon";
</script>

<Heading>Welcome to Acme</Heading>
<Text>Your account is ready.</Text>

<Heading as="h2">First steps</Heading>
<Text>Create a project and invite your team.</Text>
```

## Props

| Prop      | Type                                           | Default | Description                                         |
| --------- | ---------------------------------------------- | ------- | --------------------------------------------------- |
| `as`      | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6"` | `"h1"`  | HTML heading tag.                                   |
| `...rest` | `HTMLAttributes<HTMLHeadingElement>`           | —       | Attributes (`class`, `style`, `id`) and `children`. |

## Default sizes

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
