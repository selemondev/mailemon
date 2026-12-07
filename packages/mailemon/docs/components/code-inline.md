# CodeInline

> Inline monospace code span styled with --mailemon-code-background.

`CodeInline` renders an inline `<code>` element with padding, rounded corners and a monospace font stack.

## Usage

```svelte preview
<script lang="ts">
	import { CodeInline, Text } from "mailemon";
</script>

<Text>
	Run <CodeInline>mailemon check</CodeInline> before sending a campaign.
</Text>
```

## Props

Accepts all standard `HTMLAttributes<HTMLElement>` (`class`, `style`, `children`, etc.).

## CSS tokens

- `--mailemon-code-background` (default `#f1f1f3`)
- `--mailemon-ink` (default `#1a1a1a`)
