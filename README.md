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
