# Markdown

> GitHub-flavored Markdown renderer styled with --mailemon-* email tokens.

`Markdown` parses GitHub-flavored Markdown synchronously with `marked` and styles headings, tables, checklists, blockquotes, links, images, and code blocks with `--mailemon-*` tokens.

> Do not pass untrusted user input to `source`. Raw HTML inside `source` is
> written into the email without sanitization.

## Usage

```svelte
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

| Prop      | Type                                               | Default  | Description                                        |
| --------- | -------------------------------------------------- | -------- | -------------------------------------------------- |
| `source`  | `string`                                           | Required | Trusted GitHub-flavored Markdown string.           |
| `...rest` | `Omit<HTMLAttributes<HTMLDivElement>, "children">` | None     | Extra attributes forwarded to the wrapper `<div>`. |

## CSS tokens

- `--mailemon-font`
- `--mailemon-ink` (default `#1a1a1a`)
- `--mailemon-accent` (default `#0b5cff`)
- `--mailemon-border` (default `#e5e5e5`)
- `--mailemon-code-background` (default `#f1f1f3`)
