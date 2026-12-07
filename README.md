# Mailemon

Mailemon builds HTML emails from Svelte components and vanilla CSS. It inlines the CSS, writes the Outlook markup, and keeps a designed light and dark theme in Gmail, Outlook and Apple Mail.

Mailemon is in development. It is not on npm yet.

## Repository layout

| Folder              | Contents                                                                              |
| ------------------- | ------------------------------------------------------------------------------------- |
| `packages/mailemon` | The `mailemon` package and its bundled markdown docs (`packages/mailemon/docs/`)      |
| `apps/docs`         | Documentation site built with Fumapress (`/llms.txt`, `/llms-full.txt`, `.md` routes) |
| `apps/site`         | Marketing and playground site                                                         |
| `apps/preview`      | Browser preview app bundled into `mailemon dev` and `mailemon/vite`                   |
| `templates`         | Example email templates                                                               |
| `tools/docs`        | Scripts that sync bundled package docs and verify export coverage                     |
| `tools/oxlint`      | The anti-slop lint rules and the gate that blocks new findings on changed lines       |
| `tools/release`     | Checks for package manifests, tarball contents and shipped dependency advisories      |
| `tools/hooks`       | The script that maps changed files to workspaces for the pre-push hook                |

## Development

Install the dependencies with Bun 1.4.5 or later:

```sh
bun install
```

| Command                     | Result                                                                  |
| --------------------------- | ----------------------------------------------------------------------- |
| `bun run build`             | Builds every package in `packages/`                                     |
| `bun run check`             | Type-checks every workspace                                             |
| `bun run lint`              | Runs oxlint with the anti-slop rules                                    |
| `bun run fmt`               | Formats the code with oxfmt                                             |
| `bun run test`              | Runs the tests                                                          |
| `bun run lint:dependencies` | Finds unused files, exports and dependencies with knip                  |
| `bun run docs`              | Starts the docs site at `http://localhost:4400`                         |
| `bun run docs:sync`         | Syncs plain markdown docs and `llms.txt` into `packages/mailemon/docs/` |
| `bun run docs:check`        | Checks frontmatter, public export coverage and package doc sync         |

Commit messages follow Conventional Commits. A commit hook runs commitlint on each message.

## License

MIT
