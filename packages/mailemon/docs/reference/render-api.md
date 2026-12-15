# Render API

> Functions, options, return types, and client identifiers exported from mailemon.

Import rendering functions, constants, and types from `mailemon`:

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

Renders a Svelte 5 email component on the server, highlights any `CodeBlock` elements, and passes the output through `renderDocument()`.

```ts
import type { Component, ComponentProps } from "svelte";
import type { RenderResult, SvelteRenderOptions } from "mailemon";
// ---cut---
declare const render: <Comp extends Component<any>>(
	component: Comp,
	options?: SvelteRenderOptions<ComponentProps<Comp>>,
) => Promise<RenderResult>;
```

Call `render()` from a SvelteKit server route, a Vite server module, or a bundled server entry. Node.js cannot import `.svelte` files directly without Vite compilation. `render()` stores `lang` and `dir` in Svelte context so `Body` inherits them automatically.

### `SvelteRenderOptions<Props>`

Extends `RenderOptions` with `props`:

| Option        | Type              | Default      | Description                                                                                    |
| ------------- | ----------------- | ------------ | ---------------------------------------------------------------------------------------------- |
| `props`       | `Props`           | None         | Props passed to the Svelte component.                                                          |
| `colorScheme` | `ColorSchemeMode` | `"designed"` | Dark mode strategy: `"designed"`, `"light-only"`, or `"auto"`.                                 |
| `plainText`   | `boolean`         | `false`      | When `true`, writes a plain-text fallback to `result.text`.                                    |
| `minify`      | `boolean`         | `false`      | When `true`, minifies inline `style` attributes and collapses HTML whitespace outside `<pre>`. |
| `lang`        | `string`          | `"en"`       | Value written to `<html lang>` and inherited by `Body`.                                        |
| `dir`         | `TextDirection`   | `"ltr"`      | Value written to `<html dir>` and inherited by `Body`.                                         |

## `renderDocument(content, options?)`

Transforms pre-rendered `{ head, body }` HTML strings into an email document without invoking Svelte.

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

### `RenderOptions`

```ts
import type { ColorSchemeMode, TextDirection } from "mailemon";
// ---cut---
interface RenderOptions {
	colorScheme?: ColorSchemeMode;
	plainText?: boolean;
	minify?: boolean;
	lang?: string;
	dir?: TextDirection;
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

| Field             | Type                    | Description                                                                                                                                      |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `html`            | `string`                | Complete HTML document starting with `<!DOCTYPE html>`.                                                                                          |
| `text`            | `string \| null`        | Plain-text version when `plainText: true`, otherwise `null`.                                                                                     |
| `size.bytes`      | `number`                | UTF-8 byte length of `html`.                                                                                                                     |
| `size.styleChars` | `number`                | Combined character count of all `<style>` blocks in `<head>`.                                                                                    |
| `diagnostics`     | `readonly Diagnostic[]` | Render-time diagnostics (`css-invalid`, `unknown-token`, `apple-mail-pure-color`, `image-alt`, `gmail-clip`, `email-size`, `gmail-style-limit`). |

Combine `result.diagnostics` with `check(result.html)` from `mailemon/check` to include Gmail CSS syntax, accessibility, contrast, and Can I Email diagnostics.

## `escapeAttribute(value)`

Escapes `&`, `"`, `<`, and `>` as HTML entities for safe interpolation inside double-quoted HTML attributes.

```ts
declare const escapeAttribute: (value: string) => string;
```

## Types and constants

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

`CLIENT_IDS` is the readonly tuple of 16 email clients tracked across render and check diagnostics:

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
