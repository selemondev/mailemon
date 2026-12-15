# Button

> Call-to-action link button with MSO padding or fixed-size VML support for classic Outlook.

`Button` renders an email call-to-action link styled with `--mailemon-accent`, `--mailemon-accent-ink`, and `--mailemon-font`. For inline links inside body copy, use [`Link`](/components/link).

## Usage

### Flexible width

Omit `width` or `height` to render a padded `<a>` element with MSO hair-space padding so classic Outlook preserves button spacing without fixed dimensions:

```svelte
<script lang="ts">
	import { Button } from "mailemon";
</script>

<Button href="https://example.com/start" paddingX={24} paddingY={12} radius={8}>
	Open Acme
</Button>
```

### VML mode for classic Outlook

Pass both `width` and `height` to render a rounded `<v:roundrect>` VML shape in classic Outlook and a standard `<a>` button in all other clients:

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

VML does not read CSS custom properties or dark mode media queries. Set `vmlBackground` and `vmlColor` to explicit hex colors that match the light theme.

## Props

| Prop            | Type      | Default     | Description                                                                   |
| --------------- | --------- | ----------- | ----------------------------------------------------------------------------- |
| `href`          | `string`  | Required    | Destination URL.                                                              |
| `paddingX`      | `number`  | `20`        | Left and right padding in pixels.                                             |
| `paddingY`      | `number`  | `12`        | Top and bottom padding in pixels.                                             |
| `radius`        | `number`  | `4`         | Corner radius in pixels.                                                      |
| `width`         | `number`  | None        | Fixed pixel width. Pair with `height` to emit VML markup for classic Outlook. |
| `height`        | `number`  | None        | Fixed pixel height. Pair with `width` to emit VML markup for classic Outlook. |
| `target`        | `string`  | `"_blank"`  | Anchor `target` attribute.                                                    |
| `vmlBackground` | `string`  | `"#2563eb"` | Fill color of the classic Outlook VML shape.                                  |
| `vmlColor`      | `string`  | `"#fffffe"` | Text color of the classic Outlook VML shape.                                  |
| `class`         | `string`  | None        | Extra CSS class names on the `<a>` element.                                   |
| `style`         | `string`  | None        | Inline CSS appended to the `<a>` element.                                     |
| `children`      | `Snippet` | Required    | Button label.                                                                 |

## CSS tokens

- `--mailemon-accent` (default `#2563eb`)
- `--mailemon-accent-ink` (default `#fffffe`)
- `--mailemon-font`
