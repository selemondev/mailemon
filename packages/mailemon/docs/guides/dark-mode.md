# Configure dark mode

> Define light and dark CSS tokens, swap images in dark mode, and select a color scheme mode.

Define light and dark palettes with CSS custom properties on `:global(:root)` and `@media (prefers-color-scheme: dark)`. During rendering, Mailemon resolves every token into static light inline styles, dark media-query overrides, and `[data-ogsc]` and `[data-ogsb]` rules for Outlook.com.

### Create a shared theme partial

Create `emails/_theme.svelte`. The leading underscore marks the file as a partial skipped by the preview server and CLI. Include `<svelte:options css="injected" />` when compiling templates without `mailemon/vite`.

<!-- emails/_theme.svelte -->
```svelte
<svelte:options css="injected" />

<style>
	:global(:root) {
		--mailemon-background: #f1f1f3;
		--mailemon-surface: #fafafb;
		--mailemon-ink: #232327;
		--mailemon-muted: #66666d;
		--mailemon-accent: #232327;
		--mailemon-accent-ink: #fffffe;
		--mailemon-border: #e4e4e8;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-background: #0e0e10;
			--mailemon-surface: #18181b;
			--mailemon-ink: #ededef;
			--mailemon-muted: #9d9ea5;
			--mailemon-accent: #ededef;
			--mailemon-accent-ink: #1a1a1d;
			--mailemon-border: #2a2a2e;
		}
	}
</style>
```

Use near-white (`#fffffe`) and near-black (`#010101`) instead of pure `#ffffff` and `#000000`. Mailemon rewrites opaque `#ffffff` to `#fffffe` and opaque `#000000` to `#010101` automatically and emits an `apple-mail-pure-color` warning.

### Mount the theme in a layout

Render `<Theme />` inside a shared layout component or directly inside a template:

<!-- emails/_layout.svelte -->
```svelte
<script lang="ts">
	import { Body, Container, Section } from "mailemon";
	import type { Snippet } from "svelte";
	import Theme from "./_theme.svelte";

	let { children }: { children: Snippet } = $props();
</script>

<Theme />
<Body>
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			{@render children()}
		</Container>
	</Section>
</Body>
```

### Swap images in dark mode

Pass `darkSrc` to `Img` to display an alternate asset in dark mode on Apple Mail, Outlook.com, and Outlook on macOS, iOS, and Android:

```svelte
<Img
	src="https://example.com/logo-dark-ink.png"
	darkSrc="https://example.com/logo-light-ink.png"
	alt="Acme"
	width={120}
	height={32}
/>
```

Classic Outlook hides `darkSrc` inside [`NotOutlook`](/components/not-outlook) and displays `src`. Clients that ignore `@media (prefers-color-scheme: dark)`, such as Gmail, also display `src`.

### Choose a `colorScheme` mode

Pass `colorScheme` to `render()`, `renderDocument()`, `mailemon()` in Vite, or `--color-scheme` in the CLI:

| Mode           | Behavior                                                                                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"designed"`   | Default. Writes `<meta name="color-scheme" content="light only">` to block Gmail automatic inversion while keeping dark `@media` and Outlook.com `[data-ogsc]`/`[data-ogsb]` rules. |
| `"light-only"` | Omits dark rules and writes `light only` metadata so clients keep the light palette.                                                                                                |
| `"auto"`       | Writes `light dark` metadata when dark CSS rules exist and lets clients apply automatic darkening where media queries are unsupported.                                              |

```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";
// ---cut---
const { html } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	colorScheme: "designed",
});
```

## Next steps

- [CSS tokens reference](/reference/css-tokens): Review every built-in `--mailemon-*` token and default value.
- [Dark mode design](/concepts/dark-mode-design): Inspect client dark-mode behavior and contrast simulation.
- [Check API reference](/reference/check-api): Review `contrast-light`, `contrast-dark`, and client darkening rules.
