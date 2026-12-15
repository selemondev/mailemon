# Send with Mailgun

> Render a Svelte 5 email template with Mailemon and send it through Mailgun.

Render HTML and plain text with `render()` and pass both fields to `mailgun.messages.create()`.

## Prerequisites

- A Mailgun account with a sending domain and API key
- Node.js `24` or later with [Vite server rendering](/reference/vite-plugin) and `emails/welcome.svelte`

### Install packages

<!-- npm -->
```bash
npm install mailemon mailgun.js
```

<!-- pnpm -->
```bash
pnpm add mailemon mailgun.js
```

<!-- yarn -->
```bash
yarn add mailemon mailgun.js
```

<!-- bun -->
```bash
bun add mailemon mailgun.js
```

### Set the API key

Add `MAILGUN_API_KEY` to `.env`:

<!-- .env -->
```dotenv
MAILGUN_API_KEY=...
```

### Render and send

Create `send-welcome.ts` in a Vite server module or SvelteKit route. Pass the built-in `FormData` constructor to `new Mailgun(FormData)`:

<!-- send-welcome.ts -->
```ts
import { render } from "mailemon";
import Mailgun from "mailgun.js";
import Welcome from "./emails/welcome.svelte";

const mailgun = new Mailgun(FormData).client({
	username: "api",
	key: process.env.MAILGUN_API_KEY!,
});

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

await mailgun.messages.create("mg.acme.example", {
	from: "Acme <hello@mg.acme.example>",
	to: ["ada@example.com"],
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});
```

Replace `"mg.acme.example"` with the configured Mailgun sending domain. For EU accounts, pass `url: "https://api.eu.mailgun.net"` to `client()`.

### Configure a sending domain

Add the domain in Mailgun and publish its DNS records. See the [Mailgun domain documentation](https://documentation.mailgun.com/docs/mailgun/user-manual/domains/).

## Next steps

- [Send emails](/integrations/send-emails): Review SvelteKit endpoint setup and multi-recipient patterns.
- [Render API reference](/reference/render-api): Review all `render()` options and return fields.
