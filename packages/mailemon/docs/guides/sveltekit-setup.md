# Set up Mailemon in SvelteKit

> Add mailemon/vite to a SvelteKit project, preview templates during vite dev and render HTML in a server route.

Start with a SvelteKit 3 project and Node.js 24 or later. The example uses Svelte 5.60.2, Vite 8.4.1 and `@sveltejs/vite-plugin-svelte` 7.3.3.

## 1. Install Mailemon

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

Add `mailemon()` before `sveltekit()` in `vite.config.ts`. Keep the existing adapter and project options. Templates with top-level `await` need the `experimental.async` compiler option shown below.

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

## 3. Check the import alias

The endpoint imports the template from `#lib/emails/welcome.svelte`. Add the `#lib/*` entry to the existing `imports` map in `package.json` if missing.

<!-- package.json -->
```json
{
	"imports": {
		"#lib/*": "./src/lib/*"
	}
}
```

SvelteKit 2 projects can keep `$lib/emails/welcome.svelte` and set `compilerOptions.experimental.async` in `svelte.config.js`. SvelteKit 3 takes those options in `sveltekit()` instead.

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
import Welcome from "#lib/emails/welcome.svelte";

export const POST = async () => {
	const { html, text } = await render(Welcome, {
		props: { name: "Ada" },
		plainText: true,
	});
	return Response.json({ html, text });
};
```

Send a `POST` request to `/api/welcome`. The response contains `html` and `text` for the greeting `Welcome, Ada`.

## Next steps

- [Vite plugin reference](/reference/vite-plugin) for all plugin options and preview JSON API routes.
- [Render API reference](/reference/render-api) for `render` options and return fields.
- [Run email checks in CI](/testing/check-in-ci) to catch email regressions before deployment.
