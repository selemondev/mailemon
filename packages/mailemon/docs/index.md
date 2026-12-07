# Introduction

> Build HTML emails from Svelte components and vanilla CSS with dark mode for Gmail, Outlook and Apple Mail.

Mailemon compiles Svelte 5 components and vanilla CSS into HTML email. It inlines CSS, writes Outlook conditional markup, and preserves light and dark themes across Gmail, Outlook and Apple Mail.

## Install

<!-- npm -->
```bash
npm install mailemon
```

<!-- pnpm -->
```bash
pnpm add mailemon
```

<!-- yarn -->
```bash
yarn add mailemon
```

<!-- bun -->
```bash
bun add mailemon
```

## Quick start

```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});
```

Start the local preview server:

<!-- npm -->
```bash
npx mailemon dev
```

<!-- pnpm -->
```bash
pnpm exec mailemon dev
```

<!-- yarn -->
```bash
yarn mailemon dev
```

<!-- bun -->
```bash
bunx mailemon dev
```

## Plain markdown and bundled docs

- `/llms.txt` lists every page in this site.
- `/llms-full.txt` contains every page in one markdown file.
- Append `.md` to any page URL for its plain markdown source.
- Installed packages include matching markdown files in `node_modules/mailemon/docs/`.
