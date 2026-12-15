# Dark mode design

> Email client dark mode models, CSS token compilation, color scheme modes, and contrast simulation.

Email clients apply dark mode in four incompatible ways. Some clients honor `@media (prefers-color-scheme: dark)`, while others invert or darken colors automatically.

## Email client dark mode models

| Client group                                                                         | Behavior                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Apple Mail (macOS, iOS), Outlook (macOS, iOS, Android), Samsung Email                | Applies `@media (prefers-color-scheme: dark)` rules when `!important` overrides inlined light styles. Apple Mail still inverts opaque `#ffffff` and `#000000`.                             |
| Outlook.com (`outlook-web`)                                                          | Applies partial color inversion and marks recolored elements with `data-ogsc` (text) and `data-ogsb` (background). Custom `[data-ogsc]` and `[data-ogsb]` selectors override light values. |
| Gmail Android (`gmail-android`) and non-Google accounts (`gmail-non-google-account`) | Ignores `@media (prefers-color-scheme: dark)`. Applies algorithmic darkening unless `<meta name="color-scheme" content="light only">` blocks it on Google accounts.                        |
| Gmail iOS (`gmail-ios`) and non-Google accounts (`gmail-non-google-account`)         | Ignores `@media (prefers-color-scheme: dark)`. Applies full luminance inversion unless `light only` metadata blocks it on Google accounts.                                                 |

## Token compilation and pure colors

Email clients do not support CSS custom properties (`var(--token)`). Mailemon compiles `:root` and `@media (prefers-color-scheme: dark)` custom properties into three outputs:

- Static light values inlined onto elements.
- A `@media (prefers-color-scheme: dark)` block with `!important` declarations for every property whose dark value differs from its light value.
- Matching `[data-ogsc]` (for `color`) and `[data-ogsb]` (for `background` and `background-color`) selectors for Outlook.com.

During CSS lowering, Mailemon rewrites opaque `#ffffff` to `#fffffe` and opaque `#000000` to `#010101` and emits an `apple-mail-pure-color` warning.

## Color scheme modes

Pass `colorScheme` to `render()`, `renderDocument()`, `mailemon()`, or `--color-scheme` in the CLI. When a template contains no dark CSS rules, Mailemon writes `light only` metadata regardless of `colorScheme`.

| Mode           | `<meta name="color-scheme">` | Dark and Outlook.com rules                                                        | Effect                                                                                                                                                         |
| -------------- | ---------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"designed"`   | `light only`                 | Emitted with `:root { color-scheme: light dark }` inside the dark `<style>` block | Blocks Gmail automatic darkening on Google accounts while applying authored dark styles in Apple Mail, Outlook.com, Outlook native clients, and Samsung Email. |
| `"light-only"` | `light only`                 | Omitted                                                                           | Keeps the light palette in every client that honors `light only`.                                                                                              |
| `"auto"`       | `light dark`                 | Emitted                                                                           | Applies authored dark styles and permits automatic client darkening where media queries are unsupported.                                                       |

## Dark mode contrast checks

`check()` from `mailemon/check` evaluates WCAG AA contrast (`4.5:1` normal text, `3:1` large text) across light mode and four dark mode simulations: `contrast-dark`, `contrast-chromium-darkening`, `contrast-luminance-inversion`, and `contrast-outlook-partial-invert`. See [Configure dark mode](/guides/dark-mode) for setup steps and [Check API](/reference/check-api) for rule definitions.
