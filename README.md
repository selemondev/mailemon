# mailemon

mailemon builds HTML emails from Svelte components and vanilla CSS. It inlines the CSS, writes the Outlook markup, and keeps a designed light and dark theme in Gmail, Outlook and Apple Mail.

mailemon is in development. It is not on npm yet.

## Repository layout

| Folder              | Contents                                                                         |
| ------------------- | -------------------------------------------------------------------------------- |
| `packages/mailemon` | The `mailemon` package                                                           |
| `tools/oxlint`      | The anti-slop lint rules and the gate that blocks new findings on changed lines  |
| `tools/release`     | Checks for package manifests, tarball contents and shipped dependency advisories |
| `tools/hooks`       | The script that maps changed files to workspaces for the pre-push hook           |

## Development

Install the dependencies with Bun 1.4.5 or later:

```sh
bun install
```

| Command                     | Result                                                 |
| --------------------------- | ------------------------------------------------------ |
| `bun run build`             | Builds every package in `packages/`                    |
| `bun run check`             | Type-checks every workspace                            |
| `bun run lint`              | Runs oxlint with the anti-slop rules                   |
| `bun run fmt`               | Formats the code with oxfmt                            |
| `bun run test`              | Runs the tests                                         |
| `bun run lint:dependencies` | Finds unused files, exports and dependencies with knip |

Commit messages follow Conventional Commits. A commit hook runs commitlint on each message.

## License

MIT
