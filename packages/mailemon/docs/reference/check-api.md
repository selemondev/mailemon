# Check API

> Reference for check(html) from mailemon/check and every diagnostic rule, threshold and severity.

Import `check` and diagnostic types from `mailemon/check`.

```ts
declare const html: string;
// ---cut---
import { check } from "mailemon/check";
import type { ClientId, Diagnostic, DiagnosticSeverity } from "mailemon/check";

const diagnostics = check(html);
```

`check(html)` inspects rendered HTML email and returns an array of `Diagnostic` objects. Combine `result.diagnostics` from `render()` with `check(result.html)` to get the full set of checks (this is what `mailemon check` does).

## Render-time rules

These rules are emitted by `render()` and `renderDocument()`.

| Rule                    | Severity  | Affected clients                     | Trigger                                                                             |
| ----------------------- | --------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| `css-invalid`           | `error`   | All 16 clients                       | LightningCSS parse warning, or `:is()` / `:where()` containing a combinator.        |
| `unknown-token`         | `error`   | All 16 clients                       | `var(--token)` with no `:root` definition and no fallback value.                    |
| `apple-mail-pure-color` | `warning` | `apple-mail-macos`, `apple-mail-ios` | Pure `#ffffff` (rewritten to `#fffffe`) or `#000000` (rewritten to `#010101`).      |
| `image-alt`             | `warning` | None                                 | One or more `<img>` elements lacked an `alt` attribute (auto-filled with `alt=""`). |

## Gmail and size rules

Size rules run in both `renderDocument()` and `check()`. CSS syntax rules run in `check()`.

| Rule                | Severity  | Affected clients                                                        | Threshold or trigger                                                                                                                                                                                                                                                                                                                                                        |
| ------------------- | --------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gmail-clip`        | `error`   | `gmail-web`, `gmail-ios`, `gmail-android`, `gmail-non-google-account`   | UTF-8 HTML size exceeds `102,400` bytes (100 KiB).                                                                                                                                                                                                                                                                                                                          |
| `email-size`        | `warning` | Same 4 Gmail clients                                                    | UTF-8 HTML size exceeds `51,200` bytes (50 KiB) and is at most `102,400` bytes.                                                                                                                                                                                                                                                                                             |
| `gmail-style-limit` | `error`   | Same 4 Gmail clients                                                    | Combined length of all `<style>` blocks exceeds `16,384` characters.                                                                                                                                                                                                                                                                                                        |
| `gmail-css-syntax`  | `error`   | `<style>`: Gmail Web, iOS, Android; inline `style`: all 4 Gmail clients | Syntax that causes Gmail to drop a `<style>` block or declaration: `:is()`, `:where()`, comma lists in `:not()`, attribute case flags (`[... i]`/`[... s]`), range `@media` queries (`<`, `>`, `=`), `}}` without a space, space-separated `rgb()`/`rgba()`/`hsl()`/`hsla()`, or `oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color()`, `color-mix()`, `cross-fade()`. |

## Accessibility rules

All accessibility rules report `clients: []`.

| Rule               | Severity  | Trigger                                                                                                                      |
| ------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `document-title`   | `error`   | Missing or blank `<title>` element (WCAG 2.4.2).                                                                             |
| `single-h1`        | `warning` | Document contains zero or more than one `<h1>` element.                                                                      |
| `linked-image-alt` | `error`   | `<a href>` containing an `<img>` has no visible text, `aria-label`, `aria-labelledby` text or image `alt` text (WCAG 2.4.4). |
| `body-lang-dir`    | `warning` | Visible direct child of `<body>` contains text without `lang` and `dir` attributes on itself or an inner wrapper.            |

## Contrast and dark-mode simulation rules

Contrast checks enforce WCAG AA ratios: **`4.5:1`** for normal text and **`3:1`** for large text (`>= 24px`, or bold and `>= 18.67px`). Elements behind a `background-image` or `background` attribute are skipped.

| Rule                              | Severity  | Affected clients                                                                                         | Simulation                                                                                                                                       |
| --------------------------------- | --------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `contrast-light`                  | `error`   | All 16 clients                                                                                           | Evaluates light-mode CSS against default canvas `#ffffff`, text `#000000` and link `#0000ee`.                                                    |
| `contrast-dark`                   | `warning` | `apple-mail-macos`, `apple-mail-ios`, `outlook-macos`, `outlook-ios`, `outlook-android`, `samsung-email` | Runs when `@media (prefers-color-scheme: dark)` rules exist; evaluates dark rules over `#1e1e1e` canvas and `#ffffff` text.                      |
| `contrast-chromium-darkening`     | `warning` | `gmail-non-google-account` (plus `gmail-android` when meta is not `light only`)                          | Simulates Blink algorithmic darkening (W3C AERT perceived brightness + CIELAB lightness inversion + dark gray clamp).                            |
| `contrast-luminance-inversion`    | `warning` | `gmail-non-google-account` (plus `gmail-ios` when meta is not `light only`)                              | Simulates full CIELAB lightness mirroring (`100 - L`).                                                                                           |
| `contrast-outlook-partial-invert` | `warning` | `outlook-web`                                                                                            | Simulates Outlook.com partial inversion over `#333333` canvas and applies `[data-ogsc]` / `[data-ogsb]` overrides where Outlook did not recolor. |

## Can I Email support rules

`check()` scans HTML elements, attributes, image formats and CSS properties, values, functions, pseudo-selectors and at-rules against bundled Can I Email data.

- **Rule format**: `caniemail/<slug>` (for example `caniemail/css-display-flex`, `caniemail/html-svg`, `caniemail/image-webp`).
- **Severity**: `warning`.
- **Outlook awareness**: Features wrapped in `<!--[if !mso]>...<![endif]-->` (such as `<NotOutlook>`) do not report `outlook-windows-classic` as unsupported. If `outlook-windows-classic` was the only unsupported client, the warning is omitted.
- **Freshness**: Each diagnostic includes `testedAt`. When data is older than 2 years, the message notes that client support may have changed.
