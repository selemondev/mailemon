# CodeBlock

> Syntax-highlighted multi-line code block powered by Shiki with light and dark themes.

`CodeBlock` highlights source code with Shiki during `render()` and injects light and dark token CSS rules into `<head>`. When `plainText: true` is passed to `render()`, plain-text output keeps the original unencoded code string.

## Usage

```svelte
<script lang="ts">
	import { CodeBlock } from "mailemon";

	const snippet = `import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
});`;
</script>

<CodeBlock
	code={snippet}
	lang="ts"
	themes={{ light: "github-light", dark: "github-dark" }}
/>
```

## Props

| Prop      | Type                                               | Default                                          | Description                            |
| --------- | -------------------------------------------------- | ------------------------------------------------ | -------------------------------------- |
| `code`    | `string`                                           | Required                                         | Source code to highlight.              |
| `lang`    | `BundledLanguage`                                  | Required                                         | Shiki bundled language identifier.     |
| `themes`  | `{ light: BundledTheme; dark: BundledTheme }`      | `{ light: "github-light", dark: "github-dark" }` | Shiki themes for light and dark mode.  |
| `...rest` | `Omit<HTMLAttributes<HTMLPreElement>, "children">` | None                                             | Extra attributes forwarded to `<pre>`. |

## Email client behavior

- Replaces pure `#ffffff` and `#000000` token colors with `#fffffe` and `#010101` so Apple Mail does not invert them.
- Encodes spaces and tabs with non-breaking space sequences in HTML so indentation stays intact across email clients.
- Emits `@media (prefers-color-scheme: dark)` token color rules for the configured dark theme.
