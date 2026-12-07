# Dark mode design

> Why email clients break dark mode in different ways and how Mailemon's colorScheme modes handle each client.

Email clients do not share a single dark mode model. Each client decides independently whether to honor `@media (prefers-color-scheme: dark)` or rewrite your colors algorithmically.

## Four client behaviors

1. **Full `@media (prefers-color-scheme: dark)` support** (Apple Mail on macOS/iOS, Outlook on macOS/iOS/Android, Samsung Email): Honors dark media queries when `<style>` rules use `!important` to override inlined light styles. However, Apple Mail still inverts pure `#ffffff` and `#000000` even when dark rules are present.
2. **Outlook.com partial inversion** (`outlook-web`): Recolors dark text and light backgrounds automatically, tagging modified elements with `data-ogsc` (text color) and `data-ogsb` (background color). Custom `[data-ogsc]` and `[data-ogsb]` selectors override these rules.
3. **Blink algorithmic darkening** (`gmail-android`, `gmail-non-google-account`): Ignores `@media (prefers-color-scheme: dark)` and darkens light backgrounds and dark text using a CIELAB lightness inversion when the email opts into `light dark`.
4. **Full luminance inversion** (`gmail-ios`, `gmail-non-google-account`): Mirrors CIELAB lightness (`100 - L`) across text and backgrounds, often breaking contrast on mid-tone brand colors.

## How Mailemon solves this

### Token compilation

Email clients do not support CSS custom properties (`var(--token)`). Mailemon lets you author light and dark palettes with standard `:root` tokens and compiles them into three outputs:

- Static light values inlined directly on elements.
- A `@media (prefers-color-scheme: dark)` block with `!important` declarations for every property whose dark token differs from its light token.
- Automatic `[data-ogsc]` (for `color`) and `[data-ogsb]` (for `background` and `background-color`) rules for Outlook.com.

### Pure color protection

LightningCSS rewrites opaque `#ffffff` to `#fffffe` and opaque `#000000` to `#010101` during CSS lowering, preventing Apple Mail from flipping pure white or pure black.

### The three `colorScheme` modes

| Mode                   | `<meta name="color-scheme">` | Dark `<style>` and `[data-ogsc]`/`[data-ogsb]`                                      | Intended result                                                                                                                                                      |
| ---------------------- | ---------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"designed"` (default) | `light only`                 | Emitted (with `:root { color-scheme: light dark }` inside the dark `<style>` block) | Prevents Gmail Android and Gmail iOS from algorithmically inverting your palette while keeping your authored dark theme in Apple Mail, Outlook.com and Outlook apps. |
| `"light-only"`         | `light only`                 | Omitted                                                                             | Keeps the email light in every client that honors `light only`.                                                                                                      |
| `"auto"`               | `light dark`                 | Emitted                                                                             | Lets clients apply both your dark rules and automatic darkening where media queries are unsupported.                                                                 |

## Why `check()` simulates dark mode

Because Gmail Android, Gmail iOS and Outlook.com rewrite colors at view time, static light-mode contrast checks miss dark-mode readability bugs. `mailemon/check` runs four dark-mode simulations (`contrast-dark`, `contrast-chromium-darkening`, `contrast-luminance-inversion`, `contrast-outlook-partial-invert`) against WCAG AA thresholds so you see contrast failures before sending.
