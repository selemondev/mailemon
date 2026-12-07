# Hr

> Horizontal divider rule styled with --mailemon-border.

`Hr` renders a full-width `<hr>` with a 1px top border styled from `--mailemon-border` and `24px` vertical margin.

## Usage

```svelte preview
<script lang="ts">
	import { Hr, Text } from "mailemon";
</script>

<Text>Subtotal: $49.00</Text>
<Hr />
<Text>Total due: $49.00</Text>
```

## Props

Accepts all standard `HTMLAttributes<HTMLHRElement>` (`class`, `style`, `id`, etc.).

## CSS tokens

- `--mailemon-border` (default `#e5e5e5`)
