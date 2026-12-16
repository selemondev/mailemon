# Text

> Body paragraph element styled with 16px email typography and theme tokens.

`Text` renders a `<p>` element with `16px` font size, `24px` line height, `16px` bottom margin, and theme typography tokens.

## Usage

```svelte
<script lang="ts">
	import { Text } from "mailemon";
</script>

<Text>Welcome, Ada. The workspace is ready.</Text>
<Text style="margin:0;font-size:14px;line-height:20px">
	Reply to this message to reach support.
</Text>
```

## Props

Accepts all standard `HTMLAttributes<HTMLParagraphElement>` attributes (`class`, `style`, `id`, and `children`).

## Scoped styles

`Text` passes `class` to its `<p>` element. A scoped selector in the parent template does not match that paragraph. For `<Text class="notice">`, use `:global(.notice)` in the template stylesheet. To override a default such as the text color, use `style="color: #14532d"`.

`mailemon check` reports `css-unused-selector` when Svelte removes an unused selector. If the same selector matches a native element in the template, Svelte keeps the rule and emits no warning.

## CSS tokens

- `--mailemon-font`
- `--mailemon-ink` (default `#1a1a1a`)
