# Send with SendGrid

> Render a Svelte 5 email template with Mailemon and send it through SendGrid.

Render HTML and plain text with `render()` and pass both fields to `sendgrid.send()`.

## Prerequisites

- A SendGrid account with a verified sender and an API key with Mail Send permission
- Node.js `24` or later with [Vite server rendering](/reference/vite-plugin) and `emails/welcome.svelte`

### Install packages

<!-- npm -->
```bash
npm install mailemon @sendgrid/mail
```

<!-- pnpm -->
```bash
pnpm add mailemon @sendgrid/mail
```

<!-- yarn -->
```bash
yarn add mailemon @sendgrid/mail
```

<!-- bun -->
```bash
bun add mailemon @sendgrid/mail
```

### Set the API key

Add `SENDGRID_API_KEY` to `.env`:

<!-- .env -->
```dotenv
SENDGRID_API_KEY=SG....
```

### Render and send

Create `send-welcome.ts` in a Vite server module or SvelteKit route:

<!-- send-welcome.ts -->
```ts
import sendgrid from "@sendgrid/mail";
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

sendgrid.setApiKey(process.env.SENDGRID_API_KEY!);

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

await sendgrid.send({
	from: "hello@acme.example",
	to: "ada@example.com",
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});
```

If SendGrid rejects the request, `sendgrid.send()` throws an error with API details in `error.response.body`.

### Authenticate a sending domain

SendGrid requires an authenticated domain or a verified single sender. See the [SendGrid domain authentication documentation](https://www.twilio.com/docs/sendgrid/ui/account-and-settings/how-to-set-up-domain-authentication) to configure DNS records.

## Next steps

- [Send emails](/integrations/send-emails): Review SvelteKit endpoint setup and multi-recipient patterns.
- [Render API reference](/reference/render-api): Review all `render()` options and return fields.
