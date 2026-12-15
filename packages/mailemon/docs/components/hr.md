# Hr

> Full-width horizontal divider styled with --mailemon-border.

`Hr` renders a full-width `<hr>` element with a `1px` top border styled by `--mailemon-border` and `24px` top and bottom margin. For empty vertical space without a rule, use [`Spacer`](/components/spacer).

## Usage

```svelte
<script lang="ts">
	import { Hr, Text } from "mailemon";
</script>

<Text>Subtotal: $49.00</Text>
<Hr />
<Text>Total due: $49.00</Text>
```

## Props

Accepts all standard `HTMLAttributes<HTMLHRElement>` attributes (`class`, `style`, and `id`).

## CSS tokens

- `--mailemon-border` (default `#e5e5e5`)
