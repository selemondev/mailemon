# Button

> Email-safe link button with MSO hair-space padding or rounded VML mode for classic Outlook.

`Button` renders an email-safe call-to-action link styled with `--mailemon-accent`, `--mailemon-accent-ink` and `--mailemon-font`.

## Usage

### Default mode (flexible width)

Omit `width` or `height` to render a padded `<a>` link with MSO hair-space padding so classic Outlook preserves padding without fixed dimensions.

```svelte preview
<script lang="ts">
	import { Button } from "mailemon";
</script>

<Button href="https://example.com/start" paddingX={24} paddingY={12} radius={8}>
	Open Acme
</Button>
```

### VML mode (rounded corners in classic Outlook)

Pass both `width` and `height` to render a rounded `<v:roundrect>` VML shape in classic Outlook and a standard `<a>` button in all other clients.

```svelte
<Button
	href="https://example.com/start"
	width={200}
	height={44}
	radius={8}
	vmlBackground="#232327"
	vmlColor="#fffffe"
>
	Open Acme
</Button>
```

VML cannot read CSS custom properties or follow dark mode. Set `vmlBackground` and `vmlColor` to explicit hex colors matching your light theme.

## Props

| Prop            | Type      | Default      | Description                                               |
| --------------- | --------- | ------------ | --------------------------------------------------------- |
| `href`          | `string`  | **Required** | Destination URL.                                          |
| `paddingX`      | `number`  | `20`         | Left and right padding in pixels.                         |
| `paddingY`      | `number`  | `12`         | Top and bottom padding in pixels.                         |
| `radius`        | `number`  | `4`          | Corner radius in pixels.                                  |
| `width`         | `number`  | —            | Fixed pixel width. Pair with `height` to enable VML mode. |
| `height`        | `number`  | —            | Fixed pixel height. Pair with `width` to enable VML mode. |
| `target`        | `string`  | `"_blank"`   | Anchor `target` attribute.                                |
| `vmlBackground` | `string`  | `"#2563eb"`  | Fill color of the VML button.                             |
| `vmlColor`      | `string`  | `"#fffffe"`  | Text color of the VML button.                             |
| `class`         | `string`  | —            | Extra CSS class names on the anchor.                      |
| `style`         | `string`  | —            | Inline CSS appended to the anchor.                        |
| `children`      | `Snippet` | **Required** | Button label.                                             |

## CSS tokens

- `--mailemon-accent` (default `#2563eb`)
- `--mailemon-accent-ink` (default `#fffffe`)
- `--mailemon-font`
