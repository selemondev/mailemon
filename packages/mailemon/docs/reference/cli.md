# CLI

> Reference for the Mailemon command-line interface (dev, export, check) and all flags.

The `mailemon` binary provides three commands: `dev`, `export` and `check`.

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

## Template discovery conventions

- Every `.svelte` file inside `--dir` is discovered as a template.
- Files and folders whose name starts with `_` (such as `_layout.svelte` or `_theme.svelte`) are skipped as partials.
- A template can export `previewProps` from `<script module>` to supply props during `dev`, `check` and `export`.

## Commands

### `mailemon dev`

Starts a local preview server that renders every template and reloads automatically when files change.

| Flag                    | Type                             | Default    | Description                              |
| ----------------------- | -------------------------------- | ---------- | ---------------------------------------- |
| `--dir <path>`          | `string`                         | `emails`   | Folder containing the templates.         |
| `--port <number>`       | `number`                         | `3000`     | Port between `1` and `65535`.            |
| `--color-scheme <mode>` | `designed \| light-only \| auto` | `designed` | Dark mode behavior of rendered previews. |

### `mailemon export`

Renders every template to static HTML files. Exits with code `1` if any template emits an `error` diagnostic.

| Flag                    | Type                             | Default    | Description                                                       |
| ----------------------- | -------------------------------- | ---------- | ----------------------------------------------------------------- |
| `--dir <path>`          | `string`                         | `emails`   | Folder containing the templates.                                  |
| `--out <path>`          | `string`                         | `out`      | Output folder for exported files.                                 |
| `--extension <ext>`     | `string`                         | `html`     | File extension for exported HTML files (leading `.` is stripped). |
| `--plain-text`          | `boolean`                        | `false`    | Also write a `.txt` file beside each exported HTML file.          |
| `--minify`              | `boolean`                        | `false`    | Minify inline styles and collapse HTML whitespace.                |
| `--color-scheme <mode>` | `designed \| light-only \| auto` | `designed` | Dark mode behavior of exported HTML.                              |

### `mailemon check`

Renders every template, combines render diagnostics with `check(html)` diagnostics, and prints a summary. Exits with code `1` if any template fails to render or has an `error` diagnostic; exits with `0` when only warnings or no problems are found.

| Flag                    | Type                             | Default    | Description                               |
| ----------------------- | -------------------------------- | ---------- | ----------------------------------------- |
| `--dir <path>`          | `string`                         | `emails`   | Folder containing the templates.          |
| `--color-scheme <mode>` | `designed \| light-only \| auto` | `designed` | Dark mode behavior used during rendering. |

### `--help`

Prints usage information and exits with code `0`. Passing an unknown command prints usage information and exits with code `1`.
