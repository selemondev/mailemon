# CLI

> Commands, flags, template discovery rules, and exit codes for the mailemon CLI.

The `mailemon` binary exposes three commands: `dev`, `export`, and `check`.

<!-- npm -->
```bash
npx mailemon <command> [options]
```

<!-- pnpm -->
```bash
pnpm exec mailemon <command> [options]
```

<!-- yarn -->
```bash
yarn mailemon <command> [options]
```

<!-- bun -->
```bash
bunx mailemon <command> [options]
```

## Template discovery

The CLI looks for `emails`, then `src/lib/emails`, then `src/emails`. It uses the first folder it finds. Pass `--dir <path>` to select a specific folder.

- Every `.svelte` file inside `--dir`, including nested folders, is treated as a template.
- Files and folders whose name starts with `_`, such as `_layout.svelte` or `_theme.svelte`, are skipped as partials.
- Templates can export `previewProps` from `<script module>` to supply component props during `dev`, `export`, and `check`. Without `previewProps`, Mailemon passes `{}`.

## `mailemon dev`

Starts a local preview server that renders every template and reloads automatically when files change.

<!-- npm -->
```bash
npx mailemon dev --dir emails --port 3000
```

<!-- pnpm -->
```bash
pnpm exec mailemon dev --dir emails --port 3000
```

<!-- yarn -->
```bash
yarn mailemon dev --dir emails --port 3000
```

<!-- bun -->
```bash
bunx mailemon dev --dir emails --port 3000
```

| Flag                    | Type                             | Default    | Description                             |
| ----------------------- | -------------------------------- | ---------- | --------------------------------------- |
| `--dir <path>`          | `string`                         | Auto       | Folder containing email templates.      |
| `--port <number>`       | `number`                         | `3000`     | Server port from `1` to `65535`.        |
| `--color-scheme <mode>` | `designed \| light-only \| auto` | `designed` | Dark mode strategy for preview renders. |

## `mailemon export`

Renders every template in `--dir` to static HTML files under `--out` and mirrors nested subfolder paths. Prints byte size and render-time diagnostics for each template. Exits with code `1` if any template emits an `error` diagnostic, or `0` otherwise.

<!-- npm -->
```bash
npx mailemon export --dir emails --out out --plain-text --minify
```

<!-- pnpm -->
```bash
pnpm exec mailemon export --dir emails --out out --plain-text --minify
```

<!-- yarn -->
```bash
yarn mailemon export --dir emails --out out --plain-text --minify
```

<!-- bun -->
```bash
bunx mailemon export --dir emails --out out --plain-text --minify
```

| Flag                    | Type                             | Default    | Description                                                                       |
| ----------------------- | -------------------------------- | ---------- | --------------------------------------------------------------------------------- |
| `--dir <path>`          | `string`                         | Auto       | Folder containing email templates.                                                |
| `--out <path>`          | `string`                         | `out`      | Destination folder for exported files.                                            |
| `--extension <ext>`     | `string`                         | `html`     | File extension for exported HTML files. Any leading `.` is stripped.              |
| `--plain-text`          | `boolean`                        | `false`    | Writes a matching `.txt` file beside each HTML file.                              |
| `--minify`              | `boolean`                        | `false`    | Minifies inline `style` attributes and collapses HTML whitespace outside `<pre>`. |
| `--color-scheme <mode>` | `designed \| light-only \| auto` | `designed` | Dark mode strategy for exported HTML.                                             |

## `mailemon check`

Renders every template in `--dir`, merges render-time diagnostics with `check(html)` diagnostics, and prints a summary. Exits with code `1` if any template fails to render or emits an `error` diagnostic. Exits with code `0` when all templates pass or emit warnings only.

`mailemon export` and `mailemon check` report `css-unused-selector` when Svelte removes a scoped selector. The warning names the file, line, and selector. See [scoped styles on Text](/components/text#scoped-styles).

<!-- npm -->
```bash
npx mailemon check --dir emails
```

<!-- pnpm -->
```bash
pnpm exec mailemon check --dir emails
```

<!-- yarn -->
```bash
yarn mailemon check --dir emails
```

<!-- bun -->
```bash
bunx mailemon check --dir emails
```

| Flag                    | Type                             | Default    | Description                               |
| ----------------------- | -------------------------------- | ---------- | ----------------------------------------- |
| `--dir <path>`          | `string`                         | Auto       | Folder containing email templates.        |
| `--color-scheme <mode>` | `designed \| light-only \| auto` | `designed` | Dark mode strategy used during rendering. |

## `--help`

Prints command usage and exits with code `0`. Passing an unknown command or extra positional arguments prints usage and exits with code `1`.
