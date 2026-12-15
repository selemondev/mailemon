# Build your first email

> Create, preview, check and export a Svelte email template with the Mailemon CLI.

Build a welcome email with Svelte 5 components, preview it in a browser, check it for email client issues and export the final HTML and plain text.

## 1. Install Mailemon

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

## 2. Create the emails folder and template

Create a folder named `emails`. Inside it, create `welcome.svelte`.

<!-- emails/welcome.svelte -->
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

The `<script module>` block exports `previewProps`. The CLI uses `previewProps` when it renders the template in `dev`, `check` and `export`.

The `<svelte:head>` block sets `<title>`. Screen readers and accessibility checks require a non-empty document title.

## 3. Preview the email

Start the preview server.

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

Open `http://localhost:3000` in your browser. Select `welcome.svelte` from the sidebar. Edit the heading text and save the file. The preview updates automatically.

## 4. Check for email client issues

Run the checker on the `emails` folder.

<!-- npm -->
```bash
npx mailemon check
```

<!-- pnpm -->
```bash
pnpm exec mailemon check
```

<!-- yarn -->
```bash
yarn mailemon check
```

<!-- bun -->
```bash
bunx mailemon check
```

The command renders each template and checks Gmail limits, accessibility, contrast and client support. It prints `no problems` when all checks pass.

## 5. Export HTML and plain text

Export the template to the `out` folder with a plain-text file and minified HTML.

<!-- npm -->
```bash
npx mailemon export --plain-text --minify
```

<!-- pnpm -->
```bash
pnpm exec mailemon export --plain-text --minify
```

<!-- yarn -->
```bash
yarn mailemon export --plain-text --minify
```

<!-- bun -->
```bash
bunx mailemon export --plain-text --minify
```

The command writes two files:

- `out/welcome.html` contains the inlined HTML email with Outlook conditional markup.
- `out/welcome.txt` contains the plain-text version.

## Next steps

- [Set up Mailemon in SvelteKit](/guides/sveltekit-setup) to render emails from your application server.
- [Configure dark mode](/guides/dark-mode) to define light and dark color tokens.
- [Body](/components/body), [Button](/components/button) and [Container](/components/container) for component props and examples.
