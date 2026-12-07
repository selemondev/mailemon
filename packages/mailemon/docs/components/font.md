# Font

> Load a web font with @font-face, set Outlook's mso-font-alt and configure --mailemon-font.

`Font` injects an `@font-face` rule and sets `:root { --mailemon-font: ... }` in `<svelte:head>`. It renders no body markup.

## Usage

### Remote web font

```svelte
<script lang="ts">
	import { Body, Font } from "mailemon";
</script>

<Font
	family="Inter"
	fallback={["Helvetica Neue", "Arial", "sans-serif"]}
	webFont={{
		url: "https://example.com/fonts/inter-regular.woff2",
		format: "woff2",
	}}
	fontWeight={400}
/>

<Body>
	<!-- Components inherit --mailemon-font -->
</Body>
```

### System font stack (no remote file)

```svelte
<Font family="Georgia" fallback={["Times New Roman", "serif"]} />
```

## Props

| Prop         | Type                                                                     | Default      | Description                                                                                   |
| ------------ | ------------------------------------------------------------------------ | ------------ | --------------------------------------------------------------------------------------------- |
| `family`     | `string`                                                                 | **Required** | Web font family name, such as `"Inter"`.                                                      |
| `fallback`   | `readonly [string, ...string[]]`                                         | **Required** | Non-empty list of fallback fonts in order. The first entry is also written to `mso-font-alt`. |
| `webFont`    | `{ url: string; format: "woff2" \| "woff" \| "truetype" \| "opentype" }` | —            | Remote font file URL and format. Omit to use a locally installed font.                        |
| `fontWeight` | `number`                                                                 | `400`        | Font weight covered by the file.                                                              |
| `fontStyle`  | `"normal" \| "italic"`                                                   | `"normal"`   | Font style covered by the file.                                                               |
