# Link

> Email anchor element styled with --mailemon-accent and underline.

`Link` renders an `<a>` element colored with `--mailemon-accent` and underlined by default.

## Usage

```svelte preview
<script lang="ts">
	import { Link, Text } from "mailemon";
</script>

<Text>
	Manage notifications in your
	<Link href="https://example.com/settings">account settings</Link>.
</Text>
```

## Props

Accepts all standard `HTMLAnchorAttributes` (`href`, `target`, `rel`, `class`, `style`, `children`, etc.).

## CSS tokens

- `--mailemon-accent` (default `#0b5cff`)
