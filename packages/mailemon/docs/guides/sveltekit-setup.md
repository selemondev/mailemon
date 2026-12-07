# Set up Mailemon in SvelteKit

> Add mailemon/vite to a SvelteKit project, preview templates during vite dev and render HTML in a server route.

Configure `mailemon/vite` in a SvelteKit or Vite project, open the preview at `/__mailemon/` and render an email from a server endpoint.

## Prerequisites

- Node.js 24 or later.
- A SvelteKit or Vite project with `vite` `>= 8.3.0`, `svelte` `>= 5.36.0` and `@sveltejs/vite-plugin-svelte` `>= 7.0.0`.

## 1. Install Mailemon

Install `mailemon` in your project.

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

## 2. Register the Vite plugin

Open `vite.config.ts` and add `mailemon()` before `sveltekit()` or `svelte()`.

<!-- vite.config.ts -->
```ts
import { sveltekit } from "@sveltejs/kit/vite";
import { mailemon } from "mailemon/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [mailemon(), sveltekit()],
});
```

The plugin runs two tasks:

1. It injects `<svelte:options css="injected" />` into email templates so component CSS stays in the rendered HTML.
2. It mounts the preview UI at `/__mailemon/` while `vite dev` runs.

## 3. Enable async Svelte compilation (optional)

If your templates use `await`, enable the `experimental.async` compiler option in `svelte.config.js`.

<!-- svelte.config.js -->
```js
export default {
	compilerOptions: {
		experimental: { async: true },
	},
};
```

## 4. Create an email template

Create `src/lib/emails/welcome.svelte`. The plugin checks `src/lib/emails`, `src/emails` and `emails` in that order.

<!-- src/lib/emails/welcome.svelte -->
```svelte
<script module lang="ts">
	interface Props {
		name: string;
	}

	export const previewProps: Props = {
		name: "Ada",
	};
</script>

<script lang="ts">
	import { Body, Container, Heading, Preview, Section, Text } from "mailemon";

	let { name }: Props = $props();
</script>

<svelte:head>
	<title>Welcome</title>
</svelte:head>

<Preview text="Your account is ready." />

<Body label="Welcome">
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			<Heading>Welcome, {name}</Heading>
			<Text>Your account is active.</Text>
		</Container>
	</Section>
</Body>
```

Files whose name starts with `_`, such as `_layout.svelte`, are treated as partials and do not appear in the preview list.

## 5. Open the preview

Start the Vite development server.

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

Vite prints the preview URL under the local server address:

```txt
  ➜  Local:   http://localhost:5173/
  ➜  Mailemon: http://localhost:5173/__mailemon/ (src/lib/emails)
```

Open `http://localhost:5173/__mailemon/` to inspect your template.

## 6. Render the email in a server endpoint

Import `render` from `mailemon` and pass the Svelte component and its props.

<!-- src/routes/api/welcome/+server.ts -->
```ts
import { render } from "mailemon";
import Welcome from "$lib/emails/welcome.svelte";

export const POST = async () => {
	const { html, text } = await render(Welcome, {
		props: { name: "Ada" },
		plainText: true,
	});
	return Response.json({ html, text });
};
```

Pass `html` and `text` to your email delivery provider.

## Next steps

- [Vite plugin reference](/reference/vite-plugin) for all plugin options and preview JSON API routes.
- [Render API reference](/reference/render-api) for `render` options and return fields.
- [Run email checks in CI](/testing/check-in-ci) to catch email regressions before deployment.
