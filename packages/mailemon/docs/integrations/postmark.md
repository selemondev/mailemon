# Send with Postmark

> Render a Svelte 5 email template with Mailemon and send it through Postmark.

Render HTML and plain text with `render()` and pass both fields to `ServerClient.sendEmail()`.

## Prerequisites

- A Postmark account with a configured server and sender identity
- Node.js `24` or later with [Vite server rendering](/reference/vite-plugin) and `emails/welcome.svelte`

### Install packages

<!-- npm -->
```bash
npm install mailemon postmark
```

<!-- pnpm -->
```bash
pnpm add mailemon postmark
```

<!-- yarn -->
```bash
yarn add mailemon postmark
```

<!-- bun -->
```bash
bun add mailemon postmark
```

### Set the server token

Add `POSTMARK_SERVER_TOKEN` to `.env`:

<!-- .env -->
```dotenv
POSTMARK_SERVER_TOKEN=...
```

### Render and send

Create `send-welcome.ts` in a Vite server module or SvelteKit route:

<!-- send-welcome.ts -->
```ts
import { render } from "mailemon";
import { ServerClient } from "postmark";
import Welcome from "./emails/welcome.svelte";

const postmark = new ServerClient(process.env.POSTMARK_SERVER_TOKEN!);

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

await postmark.sendEmail({
	From: "hello@acme.example",
	To: "ada@example.com",
	Subject: "Welcome to Acme",
	HtmlBody: html,
	TextBody: text ?? undefined,
	MessageStream: "outbound",
});
```

Use `"outbound"` for transactional streams or pass the identifier of a Postmark broadcast stream for bulk messages. `sendEmail()` rejects on API failures.

### Configure sender authentication

Postmark sends only from a verified domain or a confirmed sender signature. See the [Postmark domain documentation](https://postmarkapp.com/support/article/1046-how-do-i-verify-a-domain) to add DNS records.

## Next steps

- [Send emails](/integrations/send-emails): Review SvelteKit endpoint setup and multi-recipient patterns.
- [Render API reference](/reference/render-api): Review all `render()` options and return fields.
