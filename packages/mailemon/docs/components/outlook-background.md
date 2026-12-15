# OutlookBackground

> Background image container with CSS cover styling and MSO VML fallback for classic Outlook.

`OutlookBackground` renders a `<div>` with `background-image`, `background-size: cover`, `background-position: center`, and a solid fallback `color`. For classic Outlook on Windows, it wraps the container in MSO VML (`<v:rect>`, `<v:fill>`, and `<v:textbox>`).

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
		<Text style="color:#ededef">Faster renders and dark mode tokens.</Text>
	</Section>
</OutlookBackground>
```

Omit `height` to add `mso-fit-shape-to-text:true` so the VML shape expands with its foreground content.

## Props

| Prop       | Type      | Default  | Description                                                               |
| ---------- | --------- | -------- | ------------------------------------------------------------------------- |
| `src`      | `string`  | Required | Absolute URL of the background image.                                     |
| `color`    | `string`  | Required | Fallback background color shown while loading or when images are blocked. |
| `width`    | `number`  | Required | Fixed width in pixels for both the `<div>` and the VML shape.             |
| `height`   | `number`  | None     | Fixed height in pixels. Omit to fit foreground content automatically.     |
| `children` | `Snippet` | Required | Foreground content placed over the background image.                      |
