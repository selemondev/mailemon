# Link

> Inline underlined text link styled with --mailemon-accent.

`Link` renders an `<a>` element colored with `--mailemon-accent` and underlined by default. For standalone call-to-action buttons, use [`Button`](/components/button).

## Usage

```svelte
<script lang="ts">
	import { Link, Text } from "mailemon";
</script>

<Text>
	Manage notifications in
	<Link href="https://example.com/settings">account settings</Link>.
</Text>
```

## Props

Accepts all standard `HTMLAnchorAttributes` (`href`, `target`, `rel`, `class`, `style`, and `children`).

## CSS tokens

- `--mailemon-accent` (default `#0b5cff`)
