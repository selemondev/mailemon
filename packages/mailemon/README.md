<p align="center">
  <img src="https://raw.githubusercontent.com/selemondev/mailemon/main/apps/site/public/apple-touch-icon.png" alt="Mailemon" width="96" height="96" />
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

Build, preview and check HTML emails with the CLI, Vite or SvelteKit.

## Component examples

Mailemon includes 25 Svelte 5 components for email layout, content, code and client targeting. Here are a few examples:

<p align="center">
  <a href="https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/button.mdx"><strong>Button</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/columns.mdx"><strong>Columns</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/heading.mdx"><strong>Heading</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/code-block.mdx"><strong>CodeBlock</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/markdown.mdx"><strong>Markdown</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/preview.mdx"><strong>Preview</strong></a>
</p>

| Component                                                                                                                 | What it does                                             | Docs                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [Button](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/button.mdx)                        | Email link button with MSO padding or VML mode           | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/button.mdx)             |
| [Columns](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/columns.mdx)                      | Multi-column layout that stacks on narrow screens        | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/columns.mdx)            |
| [Heading](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/heading.mdx)                      | Heading element styled with email theme tokens           | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/heading.mdx)            |
| [CodeBlock](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/code-block.mdx)                 | Syntax-highlighted code block with light and dark styles | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/code-block.mdx)         |
| [Markdown](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/markdown.mdx)                    | GitHub-flavored Markdown rendered as email HTML          | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/markdown.mdx)           |
| [Preview](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/preview.mdx)                      | Hidden inbox preview text padded to 200 characters       | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/preview.mdx)            |
| [Img](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/img.mdx)                              | Block-level image with sizing and dark mode swap         | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/img.mdx)                |
| [OutlookBackground](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/outlook-background.mdx) | Background image container with MSO VML fallback         | [Open →](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/outlook-background.mdx) |

See the All components section below for all 25 components, or browse [the component docs on GitHub](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/components).

## Features

- **HTML and plain-text rendering**: `render()` turns Svelte 5 email templates into HTML, optional plain text, byte size and diagnostics.
- **Gmail-safe CSS inlining**: Juice inlines CSS rules and LightningCSS lowers syntax so Gmail keeps every `<style>` block.
- **Light and dark themes**: Mailemon compiles `:root` and `--mailemon-*` tokens into light inline styles, dark media queries and Outlook.com rules.
- **Classic Outlook markup**: Layout and button components emit MSO conditional comments and VML fallbacks for Windows Outlook.
- **CLI and local preview**: `mailemon dev`, `mailemon export` and `mailemon check` preview templates in a browser, export files and run checks.
- **Vite plugin**: `mailemon/vite` mounts the live preview at `/__mailemon/` during `vite dev` and injects component styles during builds.
- **Email checks in CI and tests**: `check()` and `mailemon check` test Gmail clipping, Gmail CSS limits, accessibility, WCAG AA contrast and Can I Email support across 16 clients.
- **Bundled documentation**: Markdown docs and `llms.txt` ship inside `node_modules/mailemon/docs/` for local lookup and AI tools.

## Quick start

The CLI and Vite plugin require Node.js 24 or later, Svelte `^5.46.4`, Vite `^8.3.0` and `@sveltejs/vite-plugin-svelte` `^7.0.0`.

Choose one package manager to install Mailemon and its peers.

```sh
npm install mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
pnpm add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
yarn add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
bun add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
```

Create `emails/welcome.svelte`.

```svelte
<script module lang="ts">
	export const previewProps = {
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

	let { name, startUrl }: { name: string; startUrl: string } = $props();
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

Start the preview at `http://localhost:3000`. The CLI renders `welcome.svelte` with its exported `previewProps`.

```sh
npx mailemon dev       # npm
pnpm exec mailemon dev # pnpm
yarn mailemon dev      # yarn
bunx mailemon dev      # bun
```

## Server rendering

Node.js cannot import a `.svelte` file directly. In a standalone Vite project with `"type": "module"` in `package.json`, add the plugins to `vite.config.ts`. For SvelteKit, follow the [server endpoint guide](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/%28get-started%29/guides/sveltekit-setup.mdx).

```ts
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { mailemon } from "mailemon/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [mailemon(), svelte()],
});
```

Create `render.ts` next to `vite.config.ts`.

```ts
import { render } from "mailemon";

import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

console.log(html, text);
```

Build the server entry and print both email bodies.

```sh
npx vite build --ssr render.ts --outDir out/server && node out/server/render.js       # npm
pnpm exec vite build --ssr render.ts --outDir out/server && node out/server/render.js # pnpm
yarn vite build --ssr render.ts --outDir out/server && node out/server/render.js      # yarn
bunx vite build --ssr render.ts --outDir out/server && node out/server/render.js      # bun
```

`render()` returns `html`, `text`, `size` and `diagnostics`. When `plainText` is `false` or omitted, `text` is `null`.

The Vite plugin mounts the preview at `/__mailemon/` during development. Both preview servers skip files and folders that start with `_`.

## Sending emails

Mailemon renders HTML and plain text. It does not send email. Pass `html` and `text ?? undefined` from `render()` to an email provider or an SMTP server in your server code.

Read the [Send emails overview](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/send-emails.mdx) or a provider guide:

| Provider        | Package                 | Guide                                                                                                                         |
| --------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Resend          | `resend`                | [Send with Resend](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/resend.mdx)                |
| Postmark        | `postmark`              | [Send with Postmark](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/postmark.mdx)            |
| SendGrid        | `@sendgrid/mail`        | [Send with SendGrid](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/sendgrid.mdx)            |
| Amazon SES      | `@aws-sdk/client-sesv2` | [Send with Amazon SES](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/amazon-ses.mdx)        |
| Mailgun         | `mailgun.js`            | [Send with Mailgun](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/mailgun.mdx)              |
| Any SMTP server | `nodemailer`            | [Send with Nodemailer (SMTP)](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/integrations/nodemailer.mdx) |

## Checking emails in CI and tests

`mailemon check` renders every template in a folder with its `previewProps` and reports render and `check(html)` diagnostics. The command exits with code `1` when a template fails to render or has an `error` diagnostic. If your templates are not in `emails/`, pass `--dir <path>`.

```sh
npx mailemon check       # npm
pnpm exec mailemon check # pnpm
yarn mailemon check      # yarn
bunx mailemon check      # bun
```

To test a template with specific props in unit tests, call `check()` from `mailemon/check` on the rendered HTML:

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

`check()` tests Gmail clipping (102,400 bytes), Gmail CSS syntax and limits and accessibility. It also tests WCAG AA contrast in light and dark modes and Can I Email support across 16 clients. See [Run email checks in CI](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/testing/check-in-ci.mdx), [Check emails in unit tests](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/testing/check-in-tests.mdx) and the [Check API reference](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/reference/check-api.mdx).

## All components

|                                                                                                             |                                                                                                                           |                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [Body](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/body.mdx)              | [Button](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/button.mdx)                        | [CodeBlock](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/code-block.mdx)       |
| [CodeInline](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/code-inline.mdx) | [Column](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/column.mdx)                        | [Columns](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/columns.mdx)            |
| [Container](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/container.mdx)    | [Font](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/font.mdx)                            | [Heading](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/heading.mdx)            |
| [Hr](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/hr.mdx)                  | [Img](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/img.mdx)                              | [Link](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/link.mdx)                  |
| [Markdown](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/markdown.mdx)      | [NotOutlook](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/not-outlook.mdx)               | [NotPlaintext](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/not-plaintext.mdx) |
| [Outlook](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/outlook.mdx)        | [OutlookBackground](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/outlook-background.mdx) | [Plaintext](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/plaintext.mdx)        |
| [Preview](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/preview.mdx)        | [Raw](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/raw.mdx)                              | [Row](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/row.mdx)                    |
| [Section](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/section.mdx)        | [Spacer](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/spacer.mdx)                        | [Text](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/text.mdx)                  |
| [WithUrl](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/components/with-url.mdx)       |                                                                                                                           |                                                                                                                 |

## Documentation

Markdown documentation for the installed version ships in `node_modules/mailemon/docs/`:

| Section      | Bundled path                               | Repository source                                                                                                                           |
| ------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Index        | `node_modules/mailemon/docs/llms.txt`      | [packages/mailemon/docs/llms.txt](https://github.com/selemondev/mailemon/blob/main/packages/mailemon/docs/llms.txt)                         |
| Introduction | `node_modules/mailemon/docs/index.md`      | [apps/docs/content/(get-started)/index.mdx](https://github.com/selemondev/mailemon/blob/main/apps/docs/content/%28get-started%29/index.mdx) |
| Tutorials    | `node_modules/mailemon/docs/tutorials/`    | [apps/docs/content/(get-started)/tutorials](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/%28get-started%29/tutorials) |
| Guides       | `node_modules/mailemon/docs/guides/`       | [apps/docs/content/(get-started)/guides](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/%28get-started%29/guides)       |
| Components   | `node_modules/mailemon/docs/components/`   | [apps/docs/content/components](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/components)                               |
| Integrations | `node_modules/mailemon/docs/integrations/` | [apps/docs/content/integrations](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/integrations)                           |
| Testing      | `node_modules/mailemon/docs/testing/`      | [apps/docs/content/testing](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/testing)                                     |
| Reference    | `node_modules/mailemon/docs/reference/`    | [apps/docs/content/reference](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/reference)                                 |
| Concepts     | `node_modules/mailemon/docs/concepts/`     | [apps/docs/content/concepts](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/concepts)                                   |

For monorepo development and contribution guidelines, read the [GitHub README](https://github.com/selemondev/mailemon#readme).

## Why Mailemon?

Mailemon lets Svelte developers write emails as Svelte 5 components and plain CSS, the way [React Email](https://react.email/) does for React and [Maizzle](https://maizzle.com/) does for Tailwind. It handles CSS inlining, Outlook conditional markup and light and dark theme tokens during server rendering. You keep your templates in the same Svelte codebase as your app.

## Credits

- [Svelte](https://svelte.dev/): component framework and server renderer
- [Juice](https://github.com/Automattic/juice): CSS inlining for email HTML
- [LightningCSS](https://lightningcss.dev/): CSS parsing and lowering for Gmail compatibility
- [Shiki](https://shiki.style/): syntax highlighting for `CodeBlock`
- [marked](https://marked.js.org/): Markdown parsing for `Markdown`
- [cheerio](https://cheerio.js.org/): HTML parsing and transformation during render and checks
- [Can I Email](https://www.caniemail.com/): email client support data for `check()`
- [Fumadocs](https://fumadocs.dev/): documentation site in `apps/docs`
- [Astro](https://astro.build/): marketing and playground site in `apps/site`
- [React Email](https://react.email/): component model inspiration
- [Maizzle](https://maizzle.com/): email CSS pipeline inspiration

## License

[MIT](https://github.com/selemondev/mailemon/blob/main/LICENSE) © [Selemon Brahanu](https://selemon.dev)
