# Render API

> Reference for render, renderDocument, escapeAttribute, CLIENT_IDS and core types exported from Mailemon.

Import rendering functions and types from `mailemon`.

```ts
import { render, renderDocument, escapeAttribute, CLIENT_IDS } from "mailemon";
import type {
	ClientId,
	ColorSchemeMode,
	Diagnostic,
	DiagnosticSeverity,
	EmailContent,
	RenderOptions,
	RenderResult,
	RenderSize,
	SourceLocation,
	SvelteRenderOptions,
	TextDirection,
} from "mailemon";
```

## `render(component, options?)`

Renders a Svelte 5 email component on the server and runs the full `renderDocument` pipeline.

```ts
import type { Component, ComponentProps } from "svelte";
import type { RenderResult, SvelteRenderOptions } from "mailemon";
// ---cut---
declare const render: <Comp extends Component<any>>(
	component: Comp,
	options?: SvelteRenderOptions<ComponentProps<Comp>>,
) => Promise<RenderResult>;
```

`render` writes `lang` and `dir` into Svelte context so `<Body>` inherits them automatically.

### `SvelteRenderOptions<Props>`

Extends `RenderOptions` with component props:

| Option        | Type              | Default      | Description                                                                        |
| ------------- | ----------------- | ------------ | ---------------------------------------------------------------------------------- |
| `props`       | `Props`           | —            | Props passed to the Svelte component.                                              |
| `colorScheme` | `ColorSchemeMode` | `"designed"` | Dark mode behavior: `"designed"`, `"light-only"` or `"auto"`.                      |
| `plainText`   | `boolean`         | `false`      | When `true`, writes a plain-text version to `result.text`.                         |
| `minify`      | `boolean`         | `false`      | When `true`, minifies inline styles and collapses HTML whitespace outside `<pre>`. |
| `lang`        | `string`          | `"en"`       | Value written to `<html lang>` and default `Body` `lang`.                          |
| `dir`         | `TextDirection`   | `"ltr"`      | Value written to `<html dir>` and default `Body` `dir`.                            |

## `renderDocument(content, options?)`

Transforms raw `{ head, body }` HTML strings into a complete HTML email document without invoking Svelte. Use this when integrating a custom renderer or post-processing pre-rendered markup.

```ts
import type { EmailContent, RenderOptions, RenderResult } from "mailemon";
// ---cut---
declare const renderDocument: (
	content: EmailContent,
	options?: RenderOptions,
) => RenderResult;
```

### `EmailContent`

```ts
interface EmailContent {
	head: string;
	body: string;
}
```

## `RenderResult`

```ts
import type { Diagnostic } from "mailemon";
// ---cut---
interface RenderResult {
	html: string;
	text: string | null;
	size: RenderSize;
	diagnostics: readonly Diagnostic[];
}

interface RenderSize {
	bytes: number;
	styleChars: number;
}
```

- `html`: Final HTML document starting with `<!DOCTYPE html>`.
- `text`: Plain-text version when `plainText: true`, otherwise `null`.
- `size.bytes`: UTF-8 byte length of `html`.
- `size.styleChars`: Combined character count of all `<style>` blocks in `<head>`.
- `diagnostics`: Render-time diagnostics (`css-invalid`, `unknown-token`, `apple-mail-pure-color`, `image-alt`, `gmail-clip`, `email-size`, `gmail-style-limit`). Call `check(result.html)` from `mailemon/check` for full client, contrast and accessibility diagnostics.

## `escapeAttribute(value)`

Escapes `&`, `"`, `<` and `>` as HTML entities for safe placement inside double-quoted HTML attributes.

```ts
declare const escapeAttribute: (value: string) => string;
```

## Constants and scalar types

### `ColorSchemeMode`

```ts
type ColorSchemeMode = "designed" | "light-only" | "auto";
```

### `TextDirection`

```ts
type TextDirection = "ltr" | "rtl" | "auto";
```

### `DiagnosticSeverity`

```ts
type DiagnosticSeverity = "error" | "warning";
```

### `SourceLocation`

```ts
interface SourceLocation {
	file: string;
	line: number;
}
```

### `Diagnostic`

```ts
import type { ClientId, DiagnosticSeverity, SourceLocation } from "mailemon";
// ---cut---
interface Diagnostic {
	rule: string;
	severity: DiagnosticSeverity;
	message: string;
	clients: readonly ClientId[];
	testedAt: string | null;
	source: SourceLocation | null;
}
```

### `CLIENT_IDS` and `ClientId`

`CLIENT_IDS` is the tuple of 16 email clients tracked by Mailemon:

- `apple-mail-macos`
- `apple-mail-ios`
- `gmail-web`
- `gmail-ios`
- `gmail-android`
- `gmail-non-google-account`
- `outlook-windows-classic`
- `outlook-windows-new`
- `outlook-web`
- `outlook-macos`
- `outlook-ios`
- `outlook-android`
- `yahoo`
- `aol`
- `samsung-email`
- `thunderbird`
