# Email CSS constraints

> Gmail stylesheet limits, supported CSS syntax, and classic Outlook layout rules.

Email clients apply strict HTML and CSS parsers. Unlike browsers, Gmail discards an entire `<style>` block when a single rule uses unsupported syntax or exceeds the character limit.

## Gmail limits and syntax rules

Gmail enforces two size thresholds and strict CSS syntax checks:

| Constraint                        | Limit or rule                                                                                                                                                                | Diagnostic rule            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| HTML document size                | `102,400` bytes (100 KiB) maximum before clipping (`51,200` bytes triggers a warning)                                                                                        | `gmail-clip`, `email-size` |
| Combined `<style>` length         | `16,384` characters maximum across all `<style>` blocks                                                                                                                      | `gmail-style-limit`        |
| Unsupported color syntax          | Space-separated `rgb()`/`hsl()` and modern functions (`oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color()`, `color-mix()`, `cross-fade()`)                             | `gmail-css-syntax`         |
| Unsupported selectors and queries | `:is()`, `:where()`, comma-separated selectors in `:not()`, attribute case flags (`i` or `s`), CSS nesting, range `@media` queries (`<`, `>`, `=`), and `}}` without a space | `gmail-css-syntax`         |

During rendering, LightningCSS lowers selectors and colors to legacy syntax (IE 11, Safari 9, Chrome 50) and removes modern color-space declarations. Mailemon then strips unused rules and separates `}}` into `} }`. [`mailemon/check`](/reference/check-api) scans the final HTML for any remaining syntax that Gmail rejects.

## Scoped vanilla CSS

Svelte component `<style>` blocks stay compact and map directly to inlined styles. Templates stay well below Gmail's `16,384`-character `<style>` cap without large utility sheets or `@layer` rules.

- Component styles inline onto matching elements during `render()`.
- `:root` custom properties act as design tokens (`--mailemon-*`) that resolve to static values at render time.
- Unused rules and unreferenced class attributes are removed before serialization.

## Classic Outlook tables and VML

Classic Outlook on Windows renders HTML with the Microsoft Word engine. Word ignores `max-width`, `display: flex`, `display: grid`, `border-radius`, `background-image` on `<div>`, and `padding` on `<table>`.

Mailemon isolates these Outlook workarounds inside built-in components:

- [`Container`](/components/container) wraps its centered table in a fixed-width MSO conditional table.
- [`Columns`](/components/columns) and [`Column`](/components/column) emit MSO ghost tables for side-by-side desktop columns that stack on narrow screens.
- [`Button`](/components/button) uses MSO hair-space padding by default and `<v:roundrect>` VML when `width` and `height` are set.
- [`OutlookBackground`](/components/outlook-background) pairs CSS `background-image` with `<v:rect>`, `<v:fill>`, and `<v:textbox>` VML markup.
