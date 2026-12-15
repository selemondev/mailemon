# Send with SendGrid

> Render a Svelte email with Mailemon and send it through SendGrid.

Render a Svelte email template with Mailemon and send it through SendGrid. SendGrid delivers both HTML and plain text (a text-only fallback without HTML styling). When you finish, your server script sends a welcome email through the SendGrid API.

## Prerequisites

- A SendGrid account
- A verified sender in SendGrid
- Node.js 24 or later and [Vite server rendering](/reference/vite-plugin) for `./emails/welcome.svelte`

## 1. Install the packages

Install `mailemon` and the `@sendgrid/mail` SDK (software development kit).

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

## 2. Store the API key

Create an API key (a secret token that authenticates requests to SendGrid) with the Mail Send permission in SendGrid. Store the key in an environment variable (a secret value kept outside your source code) in your `.env` file.

<!-- .env -->
```dotenv
SENDGRID_API_KEY=...
```

## 3. Render and send the email

Create `send-welcome.ts`. Set the API key with `sendgrid.setApiKey()`. Then render the template with `plainText: true` and call `sendgrid.send()`.

<!-- send-welcome.ts -->
```ts
import sendgrid from "@sendgrid/mail";
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

sendgrid.setApiKey(process.env.SENDGRID_API_KEY!);

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});

await sendgrid.send({
	from: "hello@acme.dev",
	to: "ada@example.com",
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});
```

When `plainText` is not enabled, `render()` returns `text` as `null`. Passing `text ?? undefined` avoids attaching an empty plain-text body. If SendGrid accepts the request, `sendgrid.send()` resolves. If the request fails, `sendgrid.send()` throws an error with details in `error.response.body`.

## 4. Authenticate a domain

SendGrid sends email only from an authenticated domain or a verified single sender. An authenticated domain uses DNS (Domain Name System) records to prove ownership. A single sender verifies one email address for sending. Follow the [SendGrid guide](https://www.twilio.com/docs/sendgrid/ui/account-and-settings/how-to-set-up-domain-authentication) to set up domain authentication.

## Related

- [Send emails](/integrations/send-emails) for the shared render steps and a SvelteKit server endpoint example
- [Render API reference](/reference/render-api) for every `render()` option
