# Markdown

> Render GitHub-flavored Markdown as styled email HTML.

`Markdown` parses GitHub-flavored Markdown (tables, task lists, strikethrough, blockquotes, code blocks and lists) synchronously and styles the output with your `--mailemon-*` tokens.

Raw HTML inside `source` is written as is without sanitization. Pass trusted Markdown only.

## Usage

```svelte preview
<script lang="ts">
	import { Markdown } from "mailemon";

	const changelog = `## Release 1.2

- Added \`colorScheme\` modes
- Added dark mode contrast checks

| Check | Threshold |
| --- | --- |
| Normal text | 4.5:1 |
| Large text | 3:1 |`;
</script>

<Markdown source={changelog} />
```

## Props

| Prop      | Type                                               | Default      | Description                                        |
| --------- | -------------------------------------------------- | ------------ | -------------------------------------------------- |
| `source`  | `string`                                           | **Required** | Trusted Markdown string.                           |
| `...rest` | `Omit<HTMLAttributes<HTMLDivElement>, "children">` | —            | Extra attributes forwarded to the wrapper `<div>`. |

## CSS tokens

Uses `--mailemon-font`, `--mailemon-ink`, `--mailemon-accent`, `--mailemon-border` and `--mailemon-code-background`.
