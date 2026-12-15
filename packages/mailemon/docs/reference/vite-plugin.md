# Vite plugin

> Reference for mailemon/vite plugin options, helper exports and preview JSON API routes.

Import the Vite plugin and helpers from `mailemon/vite`.

```ts
import {
	mailemon,
	PREVIEW_PATH,
	injectCssOption,
	isEmailTemplate,
} from "mailemon/vite";
import type { MailemonPluginOptions } from "mailemon/vite";
```

The CLI and Vite plugin require Node.js 24 or later, Svelte `^5.46.4`, Vite `^8.3.0` and `@sveltejs/vite-plugin-svelte` `^7.0.0`. Add `mailemon()` before `sveltekit()` or `svelte()` in `vite.config.ts`.

## `mailemon(options?)`

Returns an array of Vite plugins:

- `mailemon:css` runs in both `vite dev` and `vite build`. It injects `<svelte:options css="injected" />` into matching `.svelte` files so component styles stay in the rendered HTML.
- `mailemon:preview` runs only during `vite dev` when `preview` is not `false`. It mounts the preview UI and JSON API at `/__mailemon/`.

### `MailemonPluginOptions`

| Option        | Type                                   | Default                                                        | Description                                                   |
| ------------- | -------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| `emails`      | `string`                               | First existing of `src/lib/emails`, `src/emails`, `emails`     | Folder with email templates, relative to the Vite root.       |
| `include`     | `RegExp`                               | Any path containing an `emails` folder, or the `emails` folder | Pattern matching `.svelte` files compiled as email templates. |
| `preview`     | `boolean`                              | `true`                                                         | Serves the preview UI at `/__mailemon/` during `vite dev`.    |
| `colorScheme` | `"designed" \| "light-only" \| "auto"` | `"designed"`                                                   | Dark mode behavior of preview renders.                        |

## Helper exports

### `PREVIEW_PATH`

Constant string `"/__mailemon"`. Requests to `/__mailemon` redirect with HTTP `308` to `/__mailemon/`.

### `injectCssOption(code)`

Ensures a Svelte source string includes `<svelte:options css="injected" />`. Leaves files unchanged when a `css=` attribute is already set on `<svelte:options>`.

```ts
declare const injectCssOption: (code: string) => string;
```

### `isEmailTemplate(id, include?)`

Returns `true` when `id` ends with `.svelte` and matches `include` (defaults to `/[\\/]emails[\\/]/`).

```ts
declare const isEmailTemplate: (id: string, include?: RegExp) => boolean;
```

## Preview JSON API

Both `mailemon/vite` (under `/__mailemon/api/`) and `mailemon dev` (under `/api/`) expose the same JSON routes for browsers, scripts and coding agents.

| Route                                    | Response                                                     |
| ---------------------------------------- | ------------------------------------------------------------ |
| `GET api/settings`                       | `{ dir, templates, appVersion }`                             |
| `GET api/render?template=welcome.svelte` | `{ template, html, text, bytes, renderMs }`                  |
| `GET api/source?template=welcome.svelte` | `{ template, source }`                                       |
| `GET api/events`                         | Server-sent event stream emitting `{ files }` on each change |

```bash
curl "http://localhost:5173/__mailemon/api/render?template=welcome.svelte"
```

Unknown routes return HTTP `404` with the list of valid routes. A template that fails to render returns HTTP `500` with `{ error: { message, stack } }`.
