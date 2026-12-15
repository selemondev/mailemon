# CodeInline

> Inline monospace code element styled with email theme tokens.

`CodeInline` renders an inline `<code>` element with padding, `4px` rounded corners, `0.875em` font size, and a monospace font stack.

## Usage

```svelte
<script lang="ts">
	import { CodeInline, Text } from "mailemon";
</script>

<Text>
	Run <CodeInline>mailemon check</CodeInline> before sending a campaign.
</Text>
```

## Props

Accepts all standard `HTMLAttributes<HTMLElement>` attributes (`class`, `style`, `id`, and `children`).

## CSS tokens

- `--mailemon-code-background` (default `#f1f1f3`)
- `--mailemon-ink` (default `#1a1a1a`)
