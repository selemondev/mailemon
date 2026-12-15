# Rendering pipeline

> How render() and renderDocument() transform Svelte 5 templates into HTML and plain text.

[`render(component, options)`](/reference/render-api) renders a Svelte 5 component tree on the server, highlights any `CodeBlock` nodes with Shiki, and passes `{ head, body }` to [`renderDocument(content, options)`](/reference/render-api). `renderDocument()` transforms that markup into a complete HTML document, an optional plain-text fallback, size measurements, and render-time diagnostics.

## Document shell and markup cleanup

Mailemon wraps `{ head, body }` in an HTML document with `lang`, `dir`, and VML and Office XML namespaces (`xmlns:v`, `xmlns:o`). The shell adds standard email `<meta>` tags, an Outlook 96 DPI settings block, and MSO typography resets. Svelte server hydration comments are stripped from the markup.

`WithUrl` scopes rewrite relative URLs and query parameters innermost-first across links, images, media attributes, and VML `src`/`href` attributes before wrapper elements are removed.

## CSS compilation and inlining

Mailemon collects all `<style>` blocks and transforms them in four passes:

1. Token resolution parses `:root` and `@media (prefers-color-scheme: dark)` rules with LightningCSS and replaces `var()` calls with static values. Output splits into `base`, `dark`, and Outlook.com (`[data-ogsc]` and `[data-ogsb]`) sheets.
2. CSS lowering compiles rules for IE 11, Safari 9, and Chrome 50, expands simple `:is()` and `:where()` selectors, and drops unsupported color spaces. Opaque `#ffffff` and `#000000` rewrite to `#fffffe` and `#010101`.
3. CSS inlining applies `base` rules onto matching elements with Juice. It preserves `@media`, `@font-face`, `@keyframes`, pseudo-selectors, `!important`, and client-hook selectors (`gmail*`, `body*`, `moz-text-html*`, `ExternalClass*`, `x_*`, `ogs*`).
4. Style purging removes rules for absent classes and IDs and strips empty `@media` blocks. It inserts a space inside `}}` for Gmail and removes unreferenced class attributes.

## Attribute normalization and Outlook markup

Mailemon expands 3-digit hex values in `bgcolor` and `color` attributes. Every `<table>` receives `role="presentation"`, `cellpadding="0"`, `cellspacing="0"`, and `border="0"` defaults. Any `<img>` without `alt` receives `alt=""` and emits an `image-alt` warning.

[`Outlook`](/components/outlook) and [`NotOutlook`](/components/not-outlook) markers convert into `<!--[if mso]>...<![endif]-->` and `<!--[if !mso]><!-->...<!--<![endif]-->`.

## Plain text, minification, and size checks

When `plainText` is `true`, Mailemon extracts plain text from `<body>` before separating output wrappers. [`NotPlaintext`](/components/not-plaintext), [`Outlook`](/components/outlook), and elements carrying `data-skip-in-text` are skipped. [`Plaintext`](/components/plaintext) content is included in `result.text` and removed from `result.html`. Links with an `http` or `https` target append ` (url)` when the label differs from the URL, and [`CodeBlock`](/components/code-block) restores unencoded source indentation.

When `minify` is `true`, LightningCSS minifies inline `style` attributes and collapses HTML whitespace outside `<pre>`. Finally, Mailemon prepends `<!DOCTYPE html>`, measures UTF-8 `bytes` and combined `<style>` `styleChars`, and appends `gmail-clip`, `email-size`, and `gmail-style-limit` diagnostics when thresholds are exceeded.
