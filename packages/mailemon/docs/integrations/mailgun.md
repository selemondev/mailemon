# Send with Mailgun

> Render a Svelte email with Mailemon and send it through Mailgun.

Render a Svelte email template with Mailemon and send it through Mailgun. Mailgun delivers both HTML and plain text (a text-only fallback without HTML styling). When you finish, your server script sends a welcome email through the Mailgun API.

## Prerequisites

- A Mailgun account with a sending domain added
- Node.js 24 or later and [Vite server rendering](/reference/vite-plugin) for `./emails/welcome.svelte`

## 1. Install the packages

Install `mailemon` and the `mailgun.js` SDK (software development kit).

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

## 2. Store the API key

Copy an API key (a secret token that authenticates requests to Mailgun) from your Mailgun dashboard. Store the key in an environment variable (a secret value kept outside your source code) in your `.env` file.

<!-- .env -->
```dotenv
MAILGUN_API_KEY=...
```

## 3. Render and send the email

Create `send-welcome.ts`. Pass `FormData` (the web API object built into Node.js 18 and later for multipart HTTP requests) to `new Mailgun(FormData)`. Then render the template with `plainText: true` and call `mailgun.messages.create()`.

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
	props: { name: "Ada" },
	plainText: true,
});

await mailgun.messages.create("mg.acme.dev", {
	from: "Acme <hello@mg.acme.dev>",
	to: ["ada@example.com"],
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});
```

The first argument of `mailgun.messages.create()` is your sending domain (replace `"mg.acme.dev"` with your own domain). When `plainText` is not enabled, `render()` returns `text` as `null`. Passing `text ?? undefined` avoids attaching an empty plain-text body. If your Mailgun account is in the EU region, pass `url: "https://api.eu.mailgun.net"` inside `client()`. If the request fails, `mailgun.messages.create()` rejects with an error.

## 4. Verify a sending domain

Mailgun sends email from a verified domain. Add your domain in the Mailgun dashboard and prove ownership with DNS (Domain Name System) records. Follow the [Mailgun guide](https://documentation.mailgun.com/docs/mailgun/user-manual/domains/) to add and verify a domain.

## Related

- [Send emails](/integrations/send-emails) for the shared render steps and a SvelteKit server endpoint example
- [Render API reference](/reference/render-api) for every `render()` option
