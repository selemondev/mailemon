# Rendering pipeline

> How render() and renderDocument() transform Svelte SSR output into a client-ready HTML email.

When you call `render(Component, options)`, Svelte 5 renders the component tree to `{ head, body }` strings on the server. `renderDocument` then runs a deterministic 14-stage pipeline to produce the final email HTML and optional plain text.

## Pipeline stages

1. **Shell construction**: Wraps `head` and `body` in `<html>` with `lang`, `dir` and VML/Office XML namespaces (`xmlns:v`, `xmlns:o`). Injects standard email `<meta>` tags, an Outlook 96 DPI `<o:OfficeDocumentSettings>` XML block and an MSO font/line-height reset.
2. **Hydration marker removal**: Strips Svelte SSR comment markers (`<!--[-->`, `<!--]-->`, hash comments) so they do not bloat the email or confuse email parsers.
3. **URL rewriting**: Processes `[data-mailemon-url]` wrappers from `<WithUrl>` innermost-first, updating HTML attributes (`href`, `src`, `srcset`, `poster`, `background`) and VML `src` attributes inside Outlook comments, then unwraps the markers.
4. **Theme extraction and token resolution**: Extracts all `<style>` blocks, parses them with LightningCSS, resolves `:root` custom properties for light and dark contexts, and splits CSS into `base`, `dark` and `outlook` (`[data-ogsc]`/`[data-ogsb]`) sheets.
5. **CSS lowering and client-hook preservation**: Lowers `base` CSS with LightningCSS (targeting IE 11, Safari 9, Chrome 50) so Gmail never sees unsupported syntax. Moves client-hook selectors (`gmail*`, `body*`, `moz-text-html*`, `ExternalClass*`, `x_*`, `ogs*`) into a preserved `<style data-embed>` block.
6. **CSS inlining**: Runs Juice to inline `base` CSS rules onto matching elements while preserving media queries, `@font-face`, `@keyframes`, pseudo-selectors and `!important`.
7. **Attribute normalization**: Expands 3-digit hex values on `bgcolor` and `color` attributes, adds `role="presentation" cellpadding="0" cellspacing="0" border="0"` defaults to `<table>` elements, and fills missing `img[alt]` attributes with `alt=""` (emitting an `image-alt` warning).
8. **Style purging and `<head>` assembly**: Removes CSS rules whose classes or IDs do not exist in the rendered DOM, strips empty `@media` blocks, inserts a space inside `}}` for Gmail, adds `color-scheme` and `supported-color-schemes` `<meta>` tags, and appends up to three clean `<style>` blocks (preserved base, dark overrides, Outlook.com overrides).
9. **Unused class removal**: Strips every class name from `[class]` attributes that is not referenced by the surviving `<style>` blocks, keeping markup compact.
10. **Outlook conditional comments**: Converts `<mailemon-outlook>` into `<!--[if mso]>...<![endif]-->` and `<mailemon-not-outlook>` into `<!--[if !mso]><!-->...<!--<![endif]-->`.
11. **Optional minification**: When `minify: true`, minifies every inline `style` attribute with LightningCSS and collapses HTML whitespace outside `<pre>`.
12. **Optional plain-text extraction**: When `plainText: true`, walks `<body>` before separating outputs, skipping `NotPlaintext` and `data-skip-in-text` elements while including `Plaintext` blocks and formatting links and lists.
13. **Output separation**: Removes `<Plaintext>` elements from the HTML DOM and unwraps `<NotPlaintext>` wrappers.
14. **Serialization and size checks**: Prepends `<!DOCTYPE html>`, measures UTF-8 `bytes` and `<style>` `styleChars`, appends size diagnostics (`gmail-clip`, `email-size`, `gmail-style-limit`) and deduplicates diagnostics.

## Why order matters

- **URLs rewrite before Outlook comment conversion** so `<WithUrl>` can also update `<v:fill>` and `<v:image>` tags inside conditional comments.
- **Plain text runs before output separation** so `<Plaintext>` nodes are still in the DOM when text is extracted, then removed from the final HTML.
- **Style purging runs before class removal** so classes that exist only for dark-mode or responsive media queries stay on their elements while classes that were fully inlined are removed.
