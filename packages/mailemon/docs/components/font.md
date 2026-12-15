# Font

> Web font and system font stack loader that sets --mailemon-font and mso-font-alt.

`Font` injects an `@font-face` rule with `mso-font-alt` and sets `:root { --mailemon-font: ... }` in `<svelte:head>`. It renders no body markup. Generic family keywords (`serif`, `sans-serif`, `monospace`, `cursive`, `fantasy`, `system-ui`, `ui-serif`, `ui-sans-serif`, `ui-monospace`, `ui-rounded`) stay unquoted in the generated font stack.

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

### System font stack

Omit `webFont` to select a locally installed font with fallbacks:

```svelte
<Font family="Georgia" fallback={["Times New Roman", "serif"]} />
```

## Props

| Prop         | Type                                                                     | Default    | Description                                                                       |
| ------------ | ------------------------------------------------------------------------ | ---------- | --------------------------------------------------------------------------------- |
| `family`     | `string`                                                                 | Required   | Font family name, such as `"Inter"`.                                              |
| `fallback`   | `readonly [string, ...string[]]`                                         | Required   | Non-empty fallback font stack in order. The first entry also sets `mso-font-alt`. |
| `webFont`    | `{ url: string; format: "woff2" \| "woff" \| "truetype" \| "opentype" }` | None       | Remote font URL and format. Omit for local fonts.                                 |
| `fontWeight` | `number`                                                                 | `400`      | Font weight covered by the `@font-face` rule.                                     |
| `fontStyle`  | `"normal" \| "italic"`                                                   | `"normal"` | Font style covered by the `@font-face` rule.                                      |
