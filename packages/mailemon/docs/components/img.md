# Img

> Block-level email image with attribute and CSS sizing and optional dark mode swap.

`Img` renders a block-level `<img>` with `border: 0` and writes `width` and `height` as both HTML attributes and inline CSS.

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

### Dark-mode image swap

Pass `darkSrc` to swap the image in Apple Mail, Outlook.com and the Outlook apps when dark mode is active. Classic Outlook hides the dark image inside `NotOutlook` and displays `src`.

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

| Prop      | Type     | Default      | Description                                                           |
| --------- | -------- | ------------ | --------------------------------------------------------------------- |
| `src`     | `string` | **Required** | Absolute URL of the light-mode image.                                 |
| `alt`     | `string` | **Required** | Alternative text. Pass `""` for decorative images.                    |
| `width`   | `number` | —            | Width in pixels, written as both HTML attribute and inline CSS.       |
| `height`  | `number` | —            | Height in pixels, written as both HTML attribute and inline CSS.      |
| `darkSrc` | `string` | —            | Image shown in dark mode in Apple Mail, Outlook.com and Outlook apps. |
| `class`   | `string` | —            | Extra CSS class names.                                                |
| `style`   | `string` | —            | Extra inline CSS.                                                     |
