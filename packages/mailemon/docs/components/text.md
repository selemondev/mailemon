# Text

> Email paragraph styled with --mailemon-font and --mailemon-ink.

`Text` renders a `<p>` element with `16px` font size, `24px` line height and `16px` bottom margin.

## Usage

```svelte preview
<script lang="ts">
	import { Text } from "mailemon";
</script>

<Text>Hi Ada, your workspace is ready.</Text>
<Text style="margin:0;font-size:14px;line-height:20px">
	Reply to this email to reach support.
</Text>
```

## Props

Accepts all standard `HTMLAttributes<HTMLParagraphElement>` (`class`, `style`, `id`, `children`, etc.).

## CSS tokens

- `--mailemon-font`
- `--mailemon-ink` (default `#1a1a1a`)
