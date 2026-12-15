# Send with Postmark

> Render a Svelte email with Mailemon and send it through Postmark.

Render a Svelte email template with Mailemon and send it through Postmark. Postmark delivers both HTML and plain text (a text-only fallback without HTML styling). When you finish, your server script sends a welcome email through Postmark.

## Prerequisites

- A Postmark account with a server created
- A verified sender in Postmark
- Node.js 24 or later and [Vite server rendering](/reference/vite-plugin) for `./emails/welcome.svelte`

## 1. Install the packages

Install `mailemon` and the `postmark` SDK (software development kit).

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

## 2. Store the server token

Copy the server API token (a secret token that authenticates requests for one Postmark server) from your Postmark dashboard. Store the token in an environment variable (a secret value kept outside your source code) in your `.env` file.

<!-- .env -->
```dotenv
POSTMARK_SERVER_TOKEN=...
```

## 3. Render and send the email

Create `send-welcome.ts`. Call `render()` with `plainText: true` and pass `html` and `text` to `postmark.sendEmail()`.

<!-- send-welcome.ts -->
```ts
import { render } from "mailemon";
import { ServerClient } from "postmark";
import Welcome from "./emails/welcome.svelte";

const postmark = new ServerClient(process.env.POSTMARK_SERVER_TOKEN!);

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});

await postmark.sendEmail({
	From: "hello@acme.dev",
	To: "ada@example.com",
	Subject: "Welcome to Acme",
	HtmlBody: html,
	TextBody: text ?? undefined,
	MessageStream: "outbound",
});
```

When `plainText` is not enabled, `render()` returns `text` as `null`. Passing `text ?? undefined` avoids attaching an empty plain-text body. `MessageStream` selects the Postmark message stream (a channel that separates transactional email from bulk email). Use `"outbound"` for transactional email (messages triggered by a user action, such as a sign-up or receipt). For marketing emails, pass the ID of a broadcast stream instead. If delivery fails, `postmark.sendEmail()` rejects with an error.

## 4. Verify a domain or sender signature

Postmark sends email only from a verified domain or a confirmed sender signature. A verified domain uses DNS (Domain Name System) records to prove ownership. A sender signature confirms one email address through a verification link. Follow the [Postmark guide](https://postmarkapp.com/support/article/1046-how-do-i-verify-a-domain) to set up a sender identity.

## Related

- [Send emails](/integrations/send-emails) for the shared render steps and a SvelteKit server endpoint example
- [Render API reference](/reference/render-api) for every `render()` option
