# Check API

> Diagnostic rules, severities, thresholds, and client coverage for mailemon/check.

Import `check` and diagnostic types from `mailemon/check`:

```ts
declare const html: string;
// ---cut---
import { check } from "mailemon/check";
import type { ClientId, Diagnostic, DiagnosticSeverity } from "mailemon/check";

const diagnostics = check(html);
```

`check(html)` inspects rendered email HTML and returns an array of `Diagnostic` objects. Combine `result.diagnostics` from `render()` with `check(result.html)` to cover both render-time and HTML rules. Filter for `severity === "error"` to fail tests or CI checks.

## Render-time rules

`render()` and `renderDocument()` return these rules in `result.diagnostics`:

| Rule                    | Severity  | Clients                              | Trigger                                                                                      |
| ----------------------- | --------- | ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `css-invalid`           | `error`   | All 16 clients                       | LightningCSS parse warning, or `:is()` or `:where()` containing a combinator.                |
| `unknown-token`         | `error`   | All 16 clients                       | `var(--token)` with no `:root` definition and no fallback value. The declaration is removed. |
| `apple-mail-pure-color` | `warning` | `apple-mail-macos`, `apple-mail-ios` | Opaque `#ffffff` (rewritten to `#fffffe`) or `#000000` (rewritten to `#010101`).             |
| `image-alt`             | `warning` | None                                 | One or more `<img>` elements had no `alt` attribute and received `alt=""`.                   |

## Gmail and size rules

Size rules are emitted by both `renderDocument()` and `check()`. CSS syntax rules are emitted by `check()`.

| Rule                | Severity  | Clients                                                                                   | Threshold or trigger                                                                                                                                                                                                                                                                                          |
| ------------------- | --------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gmail-clip`        | `error`   | `gmail-web`, `gmail-ios`, `gmail-android`, `gmail-non-google-account`                     | UTF-8 HTML size exceeds `102,400` bytes (100 KiB).                                                                                                                                                                                                                                                            |
| `email-size`        | `warning` | `gmail-web`, `gmail-ios`, `gmail-android`, `gmail-non-google-account`                     | UTF-8 HTML size is over `51,200` bytes (50 KiB) and at most `102,400` bytes.                                                                                                                                                                                                                                  |
| `gmail-style-limit` | `error`   | `gmail-web`, `gmail-ios`, `gmail-android`, `gmail-non-google-account`                     | Combined length of all `<style>` blocks exceeds `16,384` characters.                                                                                                                                                                                                                                          |
| `gmail-css-syntax`  | `error`   | `<style>`: `gmail-web`, `gmail-ios`, `gmail-android`. Inline `style`: all 4 Gmail clients | `:is()`, `:where()`, comma-separated selectors in `:not()`, attribute case flags (`i` or `s`), range `@media` queries (`<`, `>`, `=`), `}}` without a space, space-separated `rgb()`/`rgba()`/`hsl()`/`hsla()`, or `oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color()`, `color-mix()`, `cross-fade()`. |

## Accessibility rules

All accessibility rules report `clients: []`:

| Rule               | Severity  | Trigger                                                                                                                       |
| ------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `document-title`   | `error`   | Missing or blank `<title>` element (WCAG 2.4.2).                                                                              |
| `single-h1`        | `warning` | Document has zero or more than one `<h1>` element.                                                                            |
| `linked-image-alt` | `error`   | `<a href>` containing an `<img>` has no visible text, `aria-label`, `aria-labelledby` text, or image `alt` text (WCAG 2.4.4). |
| `body-lang-dir`    | `warning` | Visible direct child of `<body>` contains text without `lang` and `dir` attributes on itself or an inner wrapper.             |

## Contrast rules

Contrast checks test visible text against WCAG AA ratios: `4.5:1` for normal text and `3:1` for large text (`>= 24px`, or bold at `>= 18.67px`). Elements hidden with `display: none` or non-visible `visibility`, and elements over a `background-image` or `background` attribute, are skipped.

| Rule                              | Severity  | Clients                                                                                                  | Evaluation model                                                                                                                                   |
| --------------------------------- | --------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contrast-light`                  | `error`   | All 16 clients                                                                                           | Evaluates light styles against `#ffffff` canvas, `#000000` text, and `#0000ee` link defaults.                                                      |
| `contrast-dark`                   | `warning` | `apple-mail-macos`, `apple-mail-ios`, `outlook-macos`, `outlook-ios`, `outlook-android`, `samsung-email` | Evaluates `@media (prefers-color-scheme: dark)` rules when present, over `#1e1e1e` canvas and `#ffffff` text.                                      |
| `contrast-chromium-darkening`     | `warning` | `gmail-non-google-account`, plus `gmail-android` unless `<meta name="color-scheme">` is `light only`     | Simulates Blink algorithmic darkening with W3C perceived brightness and CIELAB lightness inversion.                                                |
| `contrast-luminance-inversion`    | `warning` | `gmail-non-google-account`, plus `gmail-ios` unless `<meta name="color-scheme">` is `light only`         | Simulates full CIELAB lightness mirroring (`100 - L`).                                                                                             |
| `contrast-outlook-partial-invert` | `warning` | `outlook-web`                                                                                            | Simulates Outlook.com partial inversion over `#333333` canvas and applies `[data-ogsc]` and `[data-ogsb]` overrides where Outlook did not recolor. |

## Can I Email support rules

`check()` scans HTML elements, attributes, image formats, CSS properties, values, functions, pseudo-selectors, and at-rules against bundled Can I Email data:

- Rule identifiers use the `caniemail/<slug>` format, such as `caniemail/css-opacity` and `caniemail/css-border-radius`.
- Every Can I Email diagnostic has severity `warning`.
- Features inside `<!--[if !mso]>` (produced by [`NotOutlook`](/components/not-outlook)) exclude `outlook-windows-classic`. When classic Outlook is the only unsupported client, `check()` omits the warning.
- Each diagnostic sets `testedAt` from Can I Email data. When `testedAt` is older than 2 years, the message notes that client support can differ from the recorded test date.
