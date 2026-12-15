# Introduction

> Build HTML emails from Svelte components and vanilla CSS with dark mode for Gmail, Outlook and Apple Mail.

Mailemon compiles Svelte 5 components and vanilla CSS into HTML email. It inlines CSS, writes Outlook conditional markup, and preserves light and dark themes across Gmail, Outlook and Apple Mail.

## Install

The CLI and Vite plugin require Node.js 24 or later, Svelte `^5.46.4`, Vite `^8.3.0` and `@sveltejs/vite-plugin-svelte` `^7.0.0`.

<!-- npm -->
```bash
npm install mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
```

<!-- pnpm -->
```bash
pnpm add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
```

<!-- yarn -->
```bash
yarn add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
```

<!-- bun -->
```bash
bun add mailemon svelte@^5.46.4 vite@^8.3.0 @sveltejs/vite-plugin-svelte@^7.0.0
```

## Quick start

Create `emails/welcome.svelte` from the [first email tutorial](/tutorials/first-email). The CLI previews it with `previewProps`. In a [SvelteKit endpoint](/guides/sveltekit-setup) or Vite server module, pass the props directly to `render()`. Node.js cannot import a `.svelte` file directly.

```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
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
