# Email CSS constraints

> Why Mailemon uses vanilla CSS with LightningCSS lowering, avoids Tailwind and emits table and VML markup for classic Outlook.

Web browsers ignore individual CSS declarations they do not understand. Email clients are stricter: a single unsupported token can cause an entire `<style>` block to be deleted.

## Why Gmail drops `<style>` blocks

Gmail parses every `<style>` block with a strict CSS sanitizer. If any rule in a block contains syntax Gmail rejects, Gmail discards the entire `<style>` block.

Common triggers include:

- **Size limit**: Total `<style>` content over `16,384` characters.
- **Document clipping**: Total HTML over `102,400` bytes (100 KiB) causes Gmail to truncate the message and show a "View entire message" link.
- **Modern color syntax**: Space-separated `rgb(0 0 0 / 50%)` or `hsl()`, and modern color spaces (`oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color()`, `color-mix()`, `light-dark()`).
- **Modern selectors and queries**: `:is()`, `:where()`, comma-separated `:not(a, b)`, attribute case flags (`[type="text" i]`), CSS nesting and range media queries (`@media (width <= 600px)`).
- **Adjacent closing braces**: `}}` at the end of a minified `@media` block without a space (`} }`).

Mailemon handles these constraints automatically during rendering:

- LightningCSS lowers CSS to legacy targets (IE 11, Safari 9, Chrome 50), expands simple `:is()`/`:where()` selectors, converts colors to comma `rgb()` / hex, and removes modern color-space declarations that cannot be lowered.
- `purgeStylesheet` removes unused rules and separates `}}` into `} }`.
- `mailemon/check` scans the final HTML for any remaining syntax that would trigger a Gmail drop.

## Why vanilla CSS instead of Tailwind

Utility frameworks such as Tailwind v4 rely on CSS custom properties (`var(--tw-*)`), `@layer`, `:where()`, `oklch()` colors and large utility sheets. Translating those patterns to email requires heavy runtime stripping and still risks exceeding Gmail's `16,384`-character `<style>` limit and `102,400`-byte clip limit.

Vanilla CSS scoped inside Svelte components maps directly to email rendering:

- Styles stay small, explicit and easy to inline.
- Custom properties are used only as design tokens (`--mailemon-*`) that Mailemon resolves at render time.
- Unused rules and unreferenced class attributes are stripped before serialization.

## Why tables and VML still exist

Classic Outlook on Windows uses the Microsoft Word HTML engine rather than a web browser engine. Word ignores `max-width`, `display: flex`, `display: grid`, `border-radius`, `background-image` on `<div>` elements and `padding` on `<table>`.

Mailemon isolates these workarounds inside components (`Container`, `Columns`, `Button`, `OutlookBackground`) using MSO conditional comments (`<!--[if mso]>...<![endif]-->`) and VML (`<v:roundrect>`, `<v:rect>`). Your templates stay readable while classic Outlook receives fixed-width tables and vector shapes.
