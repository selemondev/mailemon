<p align="center">
  <img src="https://raw.githubusercontent.com/selemondev/mailemon/main/apps/site/public/logo.svg" alt="Mailemon" width="72" height="72" />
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

It is for developers who build and send emails from SvelteKit, Vite or Node.js.

`render()` from `mailemon` returns HTML and plain text. It inlines CSS, writes Outlook conditional markup and keeps designed light and dark themes in Gmail, Outlook and Apple Mail.

## Install

Mailemon requires Node.js 24 or later and Svelte 5 (`svelte` `>= 5.36.0`). The Vite plugin (`mailemon/vite`) also requires Vite 8 (`vite` `>= 8.3.0`) and `@sveltejs/vite-plugin-svelte` (`>= 7.0.0`).

```sh
# npm
npm install mailemon

# pnpm
pnpm add mailemon

# yarn
yarn add mailemon

# bun
bun add mailemon
```

## Quick start

Create an email template at `emails/welcome.svelte`:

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

Render the template to HTML and plain text on the server:

```ts
import { render } from "mailemon";

import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});
```

`render()` returns `html`, `text`, `size` and `diagnostics`. When `plainText` is `false` or omitted, `text` is `null`.

## Preview

Start the local preview server for templates in `emails/`:

```sh
# npm
npx mailemon dev

# pnpm
pnpm exec mailemon dev

# yarn
yarn mailemon dev

# bun
bunx mailemon dev
```

Open `http://localhost:3000` in a browser. The server renders each `.svelte` file with its exported `previewProps` and reloads on each change. The server skips files and folders that start with `_`.

In a Vite or SvelteKit app, add `mailemon()` from `mailemon/vite` before `sveltekit()` or `svelte()` in `vite.config.ts`. During `vite dev`, the plugin mounts the same preview at `/__mailemon/`. It also injects `<svelte:options css="injected" />` into email templates during `vite dev` and `vite build`.

```ts
import { sveltekit } from "@sveltejs/kit/vite";
import { mailemon } from "mailemon/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [mailemon(), sveltekit()],
});
```

## Features

Mailemon prepares Svelte 5 templates for 16 email clients, including Gmail, Outlook, Apple Mail, Yahoo, AOL, Samsung Email and Thunderbird:

- Inlines CSS with Juice and lowers CSS with LightningCSS so Gmail keeps each `<style>` block.
- Compiles `:root` and `--mailemon-*` tokens into light inline styles, dark media queries and Outlook.com `[data-ogsc]` and `[data-ogsb]` rules.
- Offers three `colorScheme` modes (`designed`, `light-only` and `auto`), dark image swaps with `darkSrc` and pure-color protection for Apple Mail.
- Writes MSO conditional comments (`<!--[if mso]>...<![endif]-->`) and VML fallback inside layout and button components for classic Outlook.
- Extracts a plain-text version when `plainText` is `true`, with `Plaintext` and `NotPlaintext` for format-specific blocks.
- Includes a CLI (`mailemon dev`, `mailemon export`, `mailemon check`) and a Vite plugin (`mailemon/vite`) with a live browser preview at `/__mailemon/`.
- Checks Gmail clipping, Gmail CSS limits, accessibility, WCAG AA contrast in light and dark modes and Can I Email support.
- Ships markdown documentation and `llms.txt` inside `node_modules/mailemon/docs/`.

## Components

Mailemon exports 25 Svelte 5 components:

| Category          | Components                                                                 |
| ----------------- | -------------------------------------------------------------------------- |
| Layout            | `Body`, `Section`, `Container`, `Columns`, `Row`, `Column`, `Spacer`, `Hr` |
| Content           | `Heading`, `Text`, `Link`, `Button`, `Img`, `Font`                         |
| Code and markup   | `Markdown`, `CodeBlock`, `CodeInline`, `Raw`                               |
| Inbox and URLs    | `Preview`, `WithUrl`                                                       |
| Client and format | `Outlook`, `NotOutlook`, `OutlookBackground`, `Plaintext`, `NotPlaintext`  |

See the [component docs](https://github.com/selemondev/mailemon/tree/main/apps/docs/content/components) or `node_modules/mailemon/docs/components/` for props and examples.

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
# npm
npx mailemon check

# pnpm
pnpm exec mailemon check

# yarn
yarn mailemon check

# bun
bunx mailemon check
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

## License

MIT
