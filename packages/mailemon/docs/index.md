# Introduction

> Build, preview, check, and render HTML emails with Svelte 5 and vanilla CSS.

Mailemon compiles Svelte 5 components and vanilla CSS into HTML email and plain text. The renderer inlines CSS, writes classic Outlook conditional markup, and generates dark mode rules from `:root` tokens. The checker tests rendered HTML for Gmail limits, WCAG AA contrast, accessibility, and client support across 16 email clients.

## Requirements

| Requirement                    | Supported version |
| ------------------------------ | ----------------- |
| Node.js                        | `24` or later     |
| Svelte                         | `^5.46.4`         |
| Vite                           | `^8.3.0`          |
| `@sveltejs/vite-plugin-svelte` | `^7.0.0`          |

## Install

Install `mailemon` and its peer dependencies in a Node.js project:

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

### Create an email template

Create `emails/welcome.svelte` with Mailemon layout and content components. Export `previewProps` from `<script module>` so `mailemon dev`, `mailemon check`, and `mailemon export` can render the template with sample data.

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

### Start the preview server

Start the local preview server on port `3000`:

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

Open `http://localhost:3000` to inspect `emails/welcome.svelte` with live reload.

### Render on the server

Call `render()` from a [SvelteKit endpoint](/guides/sveltekit-setup) or a Vite server module. Node.js cannot import `.svelte` files directly without Vite compilation.

<!-- render-welcome.ts -->
```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});
```

## Next steps

- [First email](/tutorials/first-email): Build, preview, check, and export a template from start to finish.
- [Set up Mailemon in SvelteKit](/guides/sveltekit-setup): Mount the Vite plugin and render emails inside server routes.
- [Configure dark mode](/guides/dark-mode): Define light and dark `--mailemon-*` tokens and dark image swaps.
- [Send emails](/integrations/send-emails): Pass rendered HTML and plain text to Resend, Postmark, SendGrid, Amazon SES, Mailgun, or Nodemailer.
- [Run email checks in CI](/testing/check-in-ci): Stop builds when a template breaks Gmail limits, accessibility, or contrast.
