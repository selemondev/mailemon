# First email

> Create, preview, check, and export a Svelte 5 email template with the Mailemon CLI.

Create a welcome email template, inspect it in the preview server, check it for email client errors, and export static HTML and plain text.

### Install Mailemon

Install `mailemon` and its peer dependencies inside a Node.js 24 project:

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

### Create the template

Create `emails/welcome.svelte`. In a [SvelteKit project](/guides/sveltekit-setup), use `src/lib/emails/welcome.svelte`. If both folders exist, add `--dir src/lib/emails` to the commands below to select the SvelteKit folder.

Export `previewProps` from `<script module>` so `mailemon dev`, `mailemon check`, and `mailemon export` can supply props automatically.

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

`<svelte:head>` sets `<title>`, which satisfies the `document-title` accessibility rule. `Body` sets `aria-label` from `label` and writes `lang` and `dir` onto the email wrapper.

### Preview the template

Start the preview server:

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

Open `http://localhost:3000` and select `welcome.svelte`. The preview reloads each time the template changes.

### Check for client issues

Run the checker on the template folder:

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

`mailemon check` renders each template and inspects Gmail size and CSS limits, accessibility, WCAG AA contrast, and Can I Email support. If a template triggers an `error` diagnostic or fails to render, the command exits with code `1`. Warnings report client support trade-offs and exit with code `0`.

### Export HTML and plain text

Export the rendered template to `out/` with minified HTML and a plain-text file:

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

- `out/welcome.html`: Inlined HTML email with classic Outlook conditional markup.
- `out/welcome.txt`: Plain-text fallback with formatted links.

## Next steps

- [Set up Mailemon in SvelteKit](/guides/sveltekit-setup): Render emails inside SvelteKit server routes.
- [Configure dark mode](/guides/dark-mode): Add light and dark color tokens and dark image swaps.
- [Send emails](/integrations/send-emails): Deliver rendered output through an email provider.
- [CLI reference](/reference/cli): Review all `dev`, `check`, and `export` flags.
- [Check API reference](/reference/check-api): Review every diagnostic rule and threshold.
