# Vite plugin

> Options, helper functions, and preview HTTP endpoints exported from mailemon/vite.

Import the Vite plugin and helper functions from `mailemon/vite`:

```ts
import {
	mailemon,
	PREVIEW_PATH,
	injectCssOption,
	isEmailTemplate,
} from "mailemon/vite";
import type { MailemonPluginOptions } from "mailemon/vite";
```

## `mailemon(options?)`

Place `mailemon()` before `sveltekit()` or `svelte()` in `vite.config.ts` so component style injection executes before Svelte compiles each template.

<!-- vite.config.ts -->
```ts
import { sveltekit } from "@sveltejs/kit/vite";
import { mailemon } from "mailemon/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		mailemon({
			emails: "src/lib/emails",
			colorScheme: "designed",
		}),
		sveltekit(),
	],
});
```

`mailemon()` returns an array of Vite plugins:

| Plugin             | Active during       | Role                                                                                                                 |
| ------------------ | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `mailemon:css`     | `serve` and `build` | Injects `<svelte:options css="injected" />` into matching `.svelte` files so component styles stay in rendered HTML. |
| `mailemon:compile` | `serve` and `build` | Instruments compiled server templates for faster repeated renders.                                                   |
| `mailemon:preview` | `serve` only        | Mounts the preview UI and JSON API at `/__mailemon/` unless `preview` is `false`.                                    |

### `MailemonPluginOptions`

| Option        | Type              | Default                                                                    | Description                                                   |
| ------------- | ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `emails`      | `string`          | First existing of `src/lib/emails`, `src/emails`, `emails`                 | Template folder relative to the Vite root.                    |
| `include`     | `RegExp`          | `/[\\/]emails[\\/]/`, or the resolved `emails` folder when `emails` is set | Pattern matching `.svelte` files compiled as email templates. |
| `preview`     | `boolean`         | `true`                                                                     | Mounts the preview UI at `/__mailemon/` during `vite dev`.    |
| `colorScheme` | `ColorSchemeMode` | `"designed"`                                                               | Dark mode strategy used for preview renders.                  |

## Helpers

### `PREVIEW_PATH`

Constant string `"/__mailemon"`. Requests to `/__mailemon` redirect with HTTP `308` to `/__mailemon/`.

### `injectCssOption(code)`

Adds `<svelte:options css="injected" />` to a Svelte source string when no `css=` attribute is present on `<svelte:options>`. Files that already declare `css=` stay unchanged.

```ts
declare const injectCssOption: (code: string) => string;
```

### `isEmailTemplate(id, include?)`

Returns `true` when `id` ends with `.svelte` and matches `include`. The default `include` pattern is `/[\\/]emails[\\/]/`.

```ts
declare const isEmailTemplate: (id: string, include?: RegExp) => boolean;
```

## Preview HTTP API

Both `mailemon/vite` (under `/__mailemon/api/`) and `mailemon dev` (under `/api/`) expose the same local HTTP endpoints:

| Endpoint                                 | Response or behavior                                                                                                             |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `GET api/settings`                       | Returns `{ dir, templates, appVersion }`.                                                                                        |
| `GET api/render?template=welcome.svelte` | Returns `{ template, html, text, bytes, renderMs }`.                                                                             |
| `GET api/source?template=welcome.svelte` | Returns `{ template, source }`.                                                                                                  |
| `PUT api/source?template=welcome.svelte` | Writes updated template source (up to `65,536` bytes) when `x-mailemon-editor: 1` is present and returns `{ template, source }`. |
| `GET api/events`                         | Server-sent event stream that emits `event: change` with `{ files }` when files in the template folder change.                   |

```bash
curl "http://localhost:5173/__mailemon/api/render?template=welcome.svelte"
```

Missing `template` parameters return HTTP `400`. Unknown templates or API paths return HTTP `404`. Render failures return HTTP `500` with `{ error: { message, stack } }`.
