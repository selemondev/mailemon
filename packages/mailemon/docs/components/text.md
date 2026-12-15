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

## CSS tokens

- `--mailemon-font`
- `--mailemon-ink` (default `#1a1a1a`)
