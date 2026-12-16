<p align="center">
  <img src="apps/site/public/apple-touch-icon.png" alt="Mailemon" width="96" height="96" />
</p>

<h1 align="center">Mailemon</h1>

<p align="center">
  Build, preview, check, and render HTML emails with Svelte 5 and vanilla CSS.
</p>

<p align="center">
  <a href="https://mailemon.senly.dev/docs/">Documentation</a>
  ·
  <a href="https://mailemon.senly.dev/docs/components/body/">Components</a>
  ·
  <a href="https://mailemon.senly.dev/docs/integrations/send-emails/">Integrations</a>
  ·
  <a href="https://mailemon.senly.dev/">Playground</a>
  ·
  <a href="https://github.com/selemondev/mailemon/issues">Report a bug</a>
</p>

Mailemon compiles Svelte 5 components and vanilla CSS into HTML email and plain text. The renderer inlines CSS with Juice and LightningCSS, writes classic Outlook conditional markup and VML fallbacks, and compiles `:root` tokens into light inline styles, dark media queries, and Outlook.com overrides. The checker tests rendered HTML for `Gmail limits`, `WCAG AA contrast`, `accessibility`, and `Can I Email` support across 16 clients.

## Requirements

| Requirement                    | Supported version |
| ------------------------------ | ----------------- |
| Node.js                        | `24` or later     |
| Svelte                         | `^5.46.4`         |
| Vite                           | `^8.3.0`          |
| `@sveltejs/vite-plugin-svelte` | `^7.0.0`          |

## Install

| Package manager | Command                                                                               |
| --------------- | ------------------------------------------------------------------------------------- |
| npm             | `npm install mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0` |
| pnpm            | `pnpm add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0`    |
| Yarn            | `yarn add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0`    |
| Bun             | `bun add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0`     |

## Quick start

Create `emails/welcome.svelte` and export `previewProps` from `<script module>`:

```svelte
<script module lang="ts">
	interface Props {
		name: string;
		startUrl: string;
	}

	export const previewProps: Props = {
		name: "Ada",
		startUrl: "https://example.com/start",
	};
</script>

<script lang="ts">
	import {
		Body,
		Button,
		Container,
		Heading,
		Preview,
		Section,
		Text,
	} from "mailemon";

	let { name, startUrl }: Props = $props();
</script>

<svelte:head>
	<title>Welcome to Acme</title>
</svelte:head>

<Preview text="Your Acme account is ready." />

<Body label="Welcome to Acme">
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			<Heading>Welcome, {name}</Heading>
			<Text>Your Acme account is ready to use.</Text>
			<Button href={startUrl} paddingX={24} radius={8}>Open Acme</Button>
		</Container>
	</Section>
</Body>
```

Start the local preview server at `http://localhost:3000`:

| Package manager | Command                  |
| --------------- | ------------------------ |
| npm             | `npx mailemon dev`       |
| pnpm            | `pnpm exec mailemon dev` |
| Yarn            | `yarn mailemon dev`      |
| Bun             | `bunx mailemon dev`      |

## Server rendering

Node.js cannot import `.svelte` files directly without Vite compilation. Register `mailemon()` before `svelte()` or `sveltekit()` in `vite.config.ts`. For SvelteKit setup, read the [SvelteKit guide](https://mailemon.senly.dev/docs/guides/sveltekit-setup/).

```ts
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { mailemon } from "mailemon/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [mailemon(), svelte()],
});
```

Call `render()` from a server route or Vite server module:

```ts
import { render } from "mailemon";

import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});
```

Build and execute a standalone Vite server entry:

| Package manager | Command                                                                                 |
| --------------- | --------------------------------------------------------------------------------------- |
| npm             | `npx vite build --ssr render.ts --outDir out/server && node out/server/render.js`       |
| pnpm            | `pnpm exec vite build --ssr render.ts --outDir out/server && node out/server/render.js` |
| Yarn            | `yarn vite build --ssr render.ts --outDir out/server && node out/server/render.js`      |
| Bun             | `bunx vite build --ssr render.ts --outDir out/server && node out/server/render.js`      |

`render()` returns `{ html, text, size, diagnostics }`. During `vite dev`, `mailemon/vite` mounts the live preview at `/__mailemon/` and skips files or folders starting with `_`.

## Components

Mailemon exports 25 Svelte 5 components from `mailemon`:

| Category         | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Layout           | [Body](https://mailemon.senly.dev/docs/components/body/), [Section](https://mailemon.senly.dev/docs/components/section/), [Container](https://mailemon.senly.dev/docs/components/container/), [Columns](https://mailemon.senly.dev/docs/components/columns/), [Column](https://mailemon.senly.dev/docs/components/column/), [Row](https://mailemon.senly.dev/docs/components/row/), [Spacer](https://mailemon.senly.dev/docs/components/spacer/), [Hr](https://mailemon.senly.dev/docs/components/hr/) |
| Content          | [Heading](https://mailemon.senly.dev/docs/components/heading/), [Text](https://mailemon.senly.dev/docs/components/text/), [Link](https://mailemon.senly.dev/docs/components/link/), [Button](https://mailemon.senly.dev/docs/components/button/), [Img](https://mailemon.senly.dev/docs/components/img/), [Font](https://mailemon.senly.dev/docs/components/font/), [Preview](https://mailemon.senly.dev/docs/components/preview/)                                                                     |
| Code and markup  | [CodeBlock](https://mailemon.senly.dev/docs/components/code-block/), [CodeInline](https://mailemon.senly.dev/docs/components/code-inline/), [Markdown](https://mailemon.senly.dev/docs/components/markdown/), [Raw](https://mailemon.senly.dev/docs/components/raw/)                                                                                                                                                                                                                                   |
| Client targeting | [Outlook](https://mailemon.senly.dev/docs/components/outlook/), [NotOutlook](https://mailemon.senly.dev/docs/components/not-outlook/), [OutlookBackground](https://mailemon.senly.dev/docs/components/outlook-background/), [Plaintext](https://mailemon.senly.dev/docs/components/plaintext/), [NotPlaintext](https://mailemon.senly.dev/docs/components/not-plaintext/), [WithUrl](https://mailemon.senly.dev/docs/components/with-url/)                                                             |

## APIs and CLI

| Entrypoint or command | Exports or purpose                                                                 | Reference                                                             |
| --------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `mailemon`            | `render`, `renderDocument`, `escapeAttribute`, `CLIENT_IDS`, and all 25 components | [Render API](https://mailemon.senly.dev/docs/reference/render-api/)   |
| `mailemon/vite`       | `mailemon`, `PREVIEW_PATH`, `injectCssOption`, `isEmailTemplate`                   | [Vite plugin](https://mailemon.senly.dev/docs/reference/vite-plugin/) |
| `mailemon/check`      | `check` and diagnostic types across 16 clients                                     | [Check API](https://mailemon.senly.dev/docs/reference/check-api/)     |
| `mailemon` CLI        | `dev`, `export`, and `check` commands                                              | [CLI reference](https://mailemon.senly.dev/docs/reference/cli/)       |
| `--mailemon-*` tokens | Light and dark theme CSS custom properties                                         | [CSS tokens](https://mailemon.senly.dev/docs/reference/css-tokens/)   |

## Email providers

Mailemon renders HTML and plain text and does not send mail directly. Pass `html` and `text ?? undefined` from `render()` to an email provider SDK or SMTP server:

| Provider   | Package                 | Guide                                                                            |
| ---------- | ----------------------- | -------------------------------------------------------------------------------- |
| Resend     | `resend`                | [Send with Resend](https://mailemon.senly.dev/docs/integrations/resend/)         |
| Postmark   | `postmark`              | [Send with Postmark](https://mailemon.senly.dev/docs/integrations/postmark/)     |
| SendGrid   | `@sendgrid/mail`        | [Send with SendGrid](https://mailemon.senly.dev/docs/integrations/sendgrid/)     |
| Amazon SES | `@aws-sdk/client-sesv2` | [Send with Amazon SES](https://mailemon.senly.dev/docs/integrations/amazon-ses/) |
| Mailgun    | `mailgun.js`            | [Send with Mailgun](https://mailemon.senly.dev/docs/integrations/mailgun/)       |
| SMTP       | `nodemailer`            | [Send with Nodemailer](https://mailemon.senly.dev/docs/integrations/nodemailer/) |

## Checking emails in CI and tests

Execute `mailemon check` on a template folder in CI. The command exits with code `1` when a template fails to render or triggers an `error` diagnostic.

| Package manager | Command                                         |
| --------------- | ----------------------------------------------- |
| npm             | `npx mailemon check --dir src/lib/emails`       |
| pnpm            | `pnpm exec mailemon check --dir src/lib/emails` |
| Yarn            | `yarn mailemon check --dir src/lib/emails`      |
| Bun             | `bunx mailemon check --dir src/lib/emails`      |

For custom prop combinations in unit tests, combine `result.diagnostics` with `check(result.html)` from `mailemon/check`:

```ts
import { render } from "mailemon";
import { check } from "mailemon/check";

import Welcome from "./emails/welcome.svelte";

const result = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

const diagnostics = [...result.diagnostics, ...check(result.html)];
const errors = diagnostics.filter((item) => item.severity === "error");
```

Read [Run email checks in CI](https://mailemon.senly.dev/docs/testing/check-in-ci/) and [Check emails in unit tests](https://mailemon.senly.dev/docs/testing/check-in-tests/) for full workflows.

## Development

This monorepo uses Bun workspaces (`bun@1.4.5` or later) and Node.js `24` or later:

| Task                                                      | Command         |
| --------------------------------------------------------- | --------------- |
| Install workspace dependencies                            | `bun install`   |
| Build packages                                            | `bun run build` |
| Start the docs at [localhost:4400](http://localhost:4400) | `bun run docs`  |
| Start the site at [localhost:4321](http://localhost:4321) | `bun run site`  |
| Type-check all workspaces                                 | `bun run check` |
| Lint with oxlint                                          | `bun run lint`  |
| Run unit tests                                            | `bun run test`  |

## Contributing

Open an issue or pull request on [GitHub](https://github.com/selemondev/mailemon).

Commit messages follow Conventional Commits. Git hooks install with `bun install`:

- `commit-msg`: checks commit messages with commitlint.
- `pre-commit`: checks staged files with `oxlint --quiet`, the anti-slop gate, and `oxfmt --check`.
- `pre-push`: lints changed files and type-checks changed workspaces.

## Credits

- [React Email](https://react.email/) — inspiration for the component model
- [Maizzle](https://maizzle.com/) — inspiration for CSS processing in emails
- [Rex by Superlogical](https://www.superlogical.com/rex) — inspiration for the hero section on [Mailemon’s homepage](https://mailemon.senly.dev/)
- [Svelte](https://github.com/sveltejs/svelte) — email components and server rendering
- [Vite](https://github.com/vitejs/vite) — template loading and live preview
- [Svelte plugin for Vite](https://github.com/sveltejs/vite-plugin-svelte) — Svelte template compilation
- [pathe](https://github.com/unjs/pathe) — file path normalization
- [Cheerio](https://github.com/cheeriojs/cheerio) — HTML parsing and transformation
- [domhandler](https://github.com/fb55/domhandler) — HTML node types and element checks
- [entities](https://github.com/fb55/entities) — HTML entity decoding
- [Juice](https://github.com/Automattic/juice) — CSS inlining
- [Lightning CSS](https://github.com/parcel-bundler/lightningcss) — CSS parsing and transformation
- [Marked](https://github.com/markedjs/marked) — Markdown rendering
- [Shiki](https://github.com/shikijs/shiki) — syntax highlighting
- [Can I Email](https://www.caniemail.com/) — email client support data
- [Fumadocs](https://fumadocs.dev/) — documentation site
- [Astro](https://astro.build/) — landing page and playground

## License

[MIT](./LICENSE) © [Selemon Brahanu](https://selemon.dev)
