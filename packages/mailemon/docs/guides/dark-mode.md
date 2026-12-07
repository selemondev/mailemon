# Configure dark mode

> Define light and dark CSS tokens, swap images in dark mode and choose a colorScheme mode.

Use CSS custom properties on `:root` and `@media (prefers-color-scheme: dark)` to theme emails for light and dark mode. Mailemon resolves every token into static light inline styles, dark media-query overrides and `[data-ogsc]` / `[data-ogsb]` rules for Outlook.com.

## 1. Create a shared theme partial

Create a partial component such as `emails/_theme.svelte` and add `<svelte:options css="injected" />` if you compile without `mailemon/vite`.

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

Avoid pure `#ffffff` and `#000000`. Use `#fffffe` and `#010101` (or off-white and near-black shades) so Apple Mail does not invert pure colors. If you write `#ffffff` or `#000000`, Mailemon rewrites them automatically and emits an `apple-mail-pure-color` warning.

## 2. Include the theme in your layout

Render `<Theme />` inside your layout or email template.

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

## 3. Swap logos and images in dark mode

Pass `darkSrc` to `Img` to display a separate image in dark mode on Apple Mail, Outlook.com and the Outlook apps.

```svelte
<Img
	src="https://example.com/logo-dark-ink.png"
	darkSrc="https://example.com/logo-light-ink.png"
	alt="Acme"
	width={120}
	height={32}
/>
```

Classic Outlook hides the dark image inside `<NotOutlook>` and displays only `src`.

## 4. Select a `colorScheme` mode

Pass `colorScheme` to `render()`, `mailemon()` in Vite or `--color-scheme` in the CLI.

- `"designed"` (default): blocks Gmail app algorithmic darkening with `<meta name="color-scheme" content="light only">` while applying your dark `@media` and `[data-ogsc]`/`[data-ogsb]` rules in clients that support them.
- `"light-only"`: strips all dark rules and keeps the email light in every client that honors `light only`.
- `"auto"`: writes `<meta name="color-scheme" content="light dark">` and lets clients darken the email automatically.

```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";
// ---cut---
const { html } = await render(Welcome, {
	props: { name: "Ada" },
	colorScheme: "designed",
});
```

## Related

- [CSS tokens reference](/reference/css-tokens) for every built-in `--mailemon-*` variable.
- [Dark mode design](/concepts/dark-mode-design) for how each email client handles dark mode.
