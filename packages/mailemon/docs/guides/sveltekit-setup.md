# Set up Mailemon in SvelteKit

> Configure the Mailemon Vite plugin in SvelteKit for live previews and server rendering.

Register the `mailemon/vite` plugin in SvelteKit to mount the live preview at `/__mailemon/` during development and render `.svelte` templates inside server routes.

## Prerequisites

- Node.js `24` or later
- Svelte `^5.46.4`, Vite `^8.3.0`, and `@sveltejs/vite-plugin-svelte` `^7.0.0`

### Install Mailemon

Install `mailemon` in the SvelteKit project:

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

### Register the Vite plugin

Add `mailemon()` before `sveltekit()` in `vite.config.ts`. Placing `mailemon()` first lets `mailemon:css` inject `<svelte:options css="injected" />` before Svelte compiles email templates.

<!-- vite.config.ts -->
```ts
import { sveltekit } from "@sveltejs/kit/vite";
import { mailemon } from "mailemon/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		mailemon(),
		sveltekit({
			compilerOptions: { experimental: { async: true } },
		}),
	],
});
```

Include `experimental.async` only when templates use top-level `await`. In SvelteKit 2, place `compilerOptions.experimental.async` in `svelte.config.js` instead of `sveltekit()`.

### Configure the library import alias

In SvelteKit 3, map `#lib/*` in `package.json` if it is not already configured. SvelteKit 2 projects can import from `$lib/emails/welcome.svelte` instead.

<!-- package.json -->
```json
{
	"imports": {
		"#lib/*": "./src/lib/*"
	}
}
```

### Create an email template

Create `src/lib/emails/welcome.svelte`. Without an explicit `emails` option, `mailemon()` discovers the first existing folder from `src/lib/emails`, `src/emails`, and `emails`.

<!-- src/lib/emails/welcome.svelte -->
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

Files and folders starting with `_`, such as `_layout.svelte` and `_theme.svelte`, are skipped as partials.

### Open the preview

Start the development server:

<!-- npm -->
```bash
npm run dev
```

<!-- pnpm -->
```bash
pnpm dev
```

<!-- yarn -->
```bash
yarn dev
```

<!-- bun -->
```bash
bun run dev
```

Vite prints the preview URL below the local server address:

```txt
  ➜  Local:   http://localhost:5173/
  ➜  Mailemon: http://localhost:5173/__mailemon/ (src/lib/emails)
```

Open `http://localhost:5173/__mailemon/` to inspect rendered HTML, plain text, and source code.

### Render in a server endpoint

Import `render` from `mailemon` inside a SvelteKit server route and pass the template with its props:

<!-- src/routes/api/welcome/+server.ts -->
```ts
import { render } from "mailemon";
import Welcome from "#lib/emails/welcome.svelte";

export const POST = async () => {
	const { html, text } = await render(Welcome, {
		props: { name: "Ada", startUrl: "https://example.com/start" },
		plainText: true,
	});
	return Response.json({ html, text });
};
```

Pass `html` and `text` to an email provider on the server as shown in [Send emails](/integrations/send-emails).

## Next steps

- [Vite plugin reference](/reference/vite-plugin): Review `MailemonPluginOptions`, helper exports, and preview API routes.
- [Render API reference](/reference/render-api): Review `render()` options, `RenderResult`, and diagnostic types.
- [Run email checks in CI](/testing/check-in-ci): Automate template checks on every build.
