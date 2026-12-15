# Img

> Block-level email image with dual HTML and CSS sizing and optional dark mode swap.

`Img` renders a block-level `<img>` with `border: 0`, `outline: none`, and `text-decoration: none`, and writes `width` and `height` as both HTML attributes and inline CSS. Outside [`WithUrl`](/components/with-url), pass an absolute URL in `src`. For background images behind text or buttons, use [`OutlookBackground`](/components/outlook-background).

## Usage

### Standard image

```svelte
<script lang="ts">
	import { Img } from "mailemon";
</script>

<Img
	src="https://example.com/banner.png"
	alt="Acme dashboard"
	width={520}
	height={260}
/>
```

### Dark mode image swap

Pass `darkSrc` to swap images in dark mode on Apple Mail, Outlook.com, and Outlook on macOS, iOS, and Android. Classic Outlook hides the dark image inside [`NotOutlook`](/components/not-outlook) and renders `src`.

```svelte
<Img
	src="https://example.com/logo-dark-ink.png"
	darkSrc="https://example.com/logo-light-ink.png"
	alt="Acme"
	width={120}
	height={32}
/>
```

## Props

| Prop      | Type     | Default  | Description                                                                                |
| --------- | -------- | -------- | ------------------------------------------------------------------------------------------ |
| `src`     | `string` | Required | Absolute URL of the light-mode image.                                                      |
| `alt`     | `string` | Required | Alternative text. Pass `""` for decorative images.                                         |
| `width`   | `number` | None     | Width in pixels, written as HTML attribute and inline CSS.                                 |
| `height`  | `number` | None     | Height in pixels, written as HTML attribute and inline CSS.                                |
| `darkSrc` | `string` | None     | Alternate image shown in dark mode on Apple Mail, Outlook.com, and Outlook native clients. |
| `class`   | `string` | None     | Extra CSS class names on the `<img>` element.                                              |
| `style`   | `string` | None     | Extra inline CSS on the `<img>` element.                                                   |

## CSS tokens

- `--mailemon-ink` (default `#1a1a1a`, applied to the dark-swap wrapper)
