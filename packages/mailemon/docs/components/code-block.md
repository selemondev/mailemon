# CodeBlock

> Syntax-highlighted code block powered by Shiki with light and dark token styles.

`CodeBlock` highlights source code with Shiki when `render()` runs and adds light and dark token CSS rules to the email head. It needs no extra Svelte compiler options.

## Usage

```svelte preview
<script lang="ts">
	import { CodeBlock } from "mailemon";

	const snippet = `import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html } = await render(Welcome, {
	props: { name: "Ada" },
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
| `code`    | `string`                                           | **Required**                                     | Source code to highlight.              |
| `lang`    | `BundledLanguage`                                  | **Required**                                     | Any Shiki bundled language identifier. |
| `themes`  | `{ light: BundledTheme; dark: BundledTheme }`      | `{ light: "github-light", dark: "github-dark" }` | Shiki themes for light and dark mode.  |
| `...rest` | `Omit<HTMLAttributes<HTMLPreElement>, "children">` | —                                                | Extra attributes forwarded to `<pre>`. |

## Email behavior

- Replaces pure `#ffffff` and `#000000` token colors with `#fffffe` and `#010101` to resist dark-mode inversion.
- Encodes spaces and tabs with non-breaking space sequences so indentation holds across email clients.
