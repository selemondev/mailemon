<p align="center">
  <img src="apps/site/public/logo.svg" alt="Mailemon" width="72" height="72" />
</p>

<h1 align="center">Mailemon</h1>

<p align="center">
  Mailemon builds HTML emails from Svelte 5 components and vanilla CSS.
</p>

<p align="center">
  <a href="https://github.com/selemondev/mailemon/tree/main/apps/docs/content"><strong>Documentation</strong></a>
  ·
  <a href="https://github.com/selemondev/mailemon/tree/main/apps/docs/content/components">Components</a>
  ·
  <a href="https://github.com/selemondev/mailemon/tree/main/apps/docs/content/integrations">Integrations</a>
  ·
  <a href="https://github.com/selemondev/mailemon/issues">Report a bug</a>
</p>

It inlines CSS, writes Outlook conditional markup and keeps designed light and dark themes in Gmail, Outlook and Apple Mail.

Mailemon is in development. It is not on npm yet.

## What it includes

- `render()` from `mailemon` returns HTML, optional plain text, byte size and render diagnostics.
- CSS inlining and lowering with Juice and LightningCSS keep `<style>` blocks safe for Gmail and resolve `--mailemon-*` tokens for light and dark themes.
- 25 Svelte 5 components cover email layout, typography, buttons, images, code blocks, Markdown, Outlook conditional markup and plain-text targeting.
- A CLI (`mailemon dev`, `mailemon export`, `mailemon check`) and a Vite plugin (`mailemon/vite`) provide a live browser preview and static export.
- `check()` from `mailemon/check` tests Gmail clipping, Gmail CSS limits, accessibility, WCAG AA contrast and Can I Email support across 16 clients.
- Markdown documentation and `llms.txt` ship inside the package at `node_modules/mailemon/docs/`.

Read [packages/mailemon/README.md](packages/mailemon/README.md) for installation, quick start, components, provider integrations and API usage. Browse the docs in [apps/docs/content](apps/docs/content) and the starter templates in [templates/emails](templates/emails).

## Repository layout

| Folder              | Contents                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| `packages/mailemon` | The `mailemon` package and its bundled markdown docs (`packages/mailemon/docs/`)                             |
| `packages/theme`    | Shared CSS tokens, fonts and code theme (`@mailemon/theme`) for docs, site and preview                       |
| `apps/docs`         | Documentation site built with Fumapress (`/llms.txt`, `/llms-full.txt` and `.md` routes)                     |
| `apps/site`         | Marketing and playground site built with Astro                                                               |
| `apps/preview`      | Browser preview app bundled into `mailemon dev` and `mailemon/vite`                                          |
| `templates`         | Starter email templates (`welcome`, `magic-link`, `password-reset`, `two-factor-code`, `receipt`, `invoice`) |
| `tools/docs`        | Scripts that sync bundled package docs and check frontmatter and export coverage                             |
| `tools/oxlint`      | Anti-slop lint rules and the gate that blocks new findings on changed lines                                  |
| `tools/release`     | Checks for package manifests, tarball contents and shipped dependency advisories                             |
| `tools/hooks`       | Script that maps changed files to workspaces for the pre-push hook                                           |

## Development

This monorepo uses Bun workspaces (`bun@1.4.5` or later) and Node.js 24 or later. Install dependencies with Bun:

```sh
bun install
```

| Command                     | Result                                                                  |
| --------------------------- | ----------------------------------------------------------------------- |
| `bun run build`             | Builds every package in `packages/`                                     |
| `bun run check`             | Type-checks every workspace                                             |
| `bun run lint`              | Runs oxlint with the anti-slop rules                                    |
| `bun run fmt`               | Formats the code with oxfmt                                             |
| `bun run fmt:check`         | Checks formatting with oxfmt                                            |
| `bun run test`              | Runs the tests                                                          |
| `bun run lint:dependencies` | Finds unused files, exports and dependencies with knip                  |
| `bun run docs`              | Starts the docs site at `http://localhost:4400`                         |
| `bun run docs:sync`         | Syncs plain markdown docs and `llms.txt` into `packages/mailemon/docs/` |
| `bun run docs:check`        | Checks frontmatter, public export coverage and package doc sync         |
| `bun run site`              | Starts the marketing and playground site at `http://localhost:4321`     |

## Contributing

Commit messages follow Conventional Commits. Git hooks run automatically after `bun install`:

- The `commit-msg` hook runs commitlint on each commit message.
- The `pre-commit` hook runs `oxlint --quiet`, the anti-slop gate on staged files and `oxfmt --check`.
- The `pre-push` hook runs oxlint on changed files and type-checks changed workspaces.

Formatting uses oxfmt with tabs and an 80-column line width. JSON files use two spaces. If you edit files in `apps/docs/content/`, run `bun run docs:sync` and `bun run docs:check` before you commit.

## License

MIT
