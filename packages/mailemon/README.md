# Mailemon

Mailemon builds HTML emails from Svelte 5 components and vanilla CSS. It inlines CSS, writes Outlook conditional markup, and preserves light and dark themes in Gmail, Outlook and Apple Mail.

## Install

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

```ts
import { render } from "mailemon";

import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});
```

Start the local preview server:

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

## Documentation

Markdown documentation for this version is bundled in `docs/`:

- Index: `node_modules/mailemon/docs/llms.txt`
- Tutorials: `node_modules/mailemon/docs/tutorials/`
- Guides: `node_modules/mailemon/docs/guides/`
- Components: `node_modules/mailemon/docs/components/`
- Reference: `node_modules/mailemon/docs/reference/`
- Concepts: `node_modules/mailemon/docs/concepts/`

## License

MIT
