# OutlookBackground

> Background image container with MSO VML fallback for classic Outlook.

`OutlookBackground` renders a `<div>` with CSS `background-image` and wraps it in MSO VML (`<v:rect>`, `<v:fill>`, `<v:textbox>`) so classic Outlook renders the background image too.

## Usage

```svelte
<script lang="ts">
	import { Heading, OutlookBackground, Section, Text } from "mailemon";
</script>

<OutlookBackground
	src="https://example.com/hero.jpg"
	color="#18181b"
	width={600}
	height={240}
>
	<Section padding="40px 32px">
		<Heading style="color:#fffffe">Release 2.0</Heading>
		<Text style="color:#ededef">Faster builds and dark mode tokens.</Text>
	</Section>
</OutlookBackground>
```

Omit `height` to let the VML shape grow with its content (`mso-fit-shape-to-text:true`).

## Props

| Prop       | Type      | Default      | Description                                                               |
| ---------- | --------- | ------------ | ------------------------------------------------------------------------- |
| `src`      | `string`  | **Required** | Absolute URL of the background image.                                     |
| `color`    | `string`  | **Required** | Fallback background color shown while loading or when images are blocked. |
| `width`    | `number`  | **Required** | Fixed width in pixels for the VML shape.                                  |
| `height`   | `number`  | —            | Fixed height in pixels. Omit to fit content automatically.                |
| `children` | `Snippet` | **Required** | Foreground content.                                                       |
