# Send with Resend

> Render a Svelte email with Mailemon and send it through Resend.

Render a Svelte email template with Mailemon and send it through Resend. Resend delivers both HTML and plain text (a text-only fallback without HTML styling). When you finish, your server script sends a welcome email and prints the Resend message ID.

## Prerequisites

- A Resend account
- Node.js 24 or later and [Vite server rendering](/reference/vite-plugin) for `./emails/welcome.svelte`

## 1. Install the packages

Install `mailemon` and the `resend` SDK (software development kit).

<!-- npm -->
```bash
npm install mailemon resend
```

<!-- pnpm -->
```bash
pnpm add mailemon resend
```

<!-- yarn -->
```bash
yarn add mailemon resend
```

<!-- bun -->
```bash
bun add mailemon resend
```

## 2. Store the API key

Create an API key (a secret token that authenticates requests to Resend) in the Resend dashboard. Store the key in an environment variable (a secret value kept outside your source code) in your `.env` file.

<!-- .env -->
```dotenv
RESEND_API_KEY=...
```

## 3. Render and send the email

Create `send-welcome.ts`. Call `render()` with `plainText: true` and pass `html` and `text` to `resend.emails.send()`.

<!-- send-welcome.ts -->
```ts
import { render } from "mailemon";
import { Resend } from "resend";
import Welcome from "./emails/welcome.svelte";

const resend = new Resend(process.env.RESEND_API_KEY);

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});

const { data, error } = await resend.emails.send({
	from: "Acme <hello@acme.dev>",
	to: ["ada@example.com"],
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});

if (error !== null) throw new Error(error.message);
console.log(data?.id);
```

When `plainText` is not enabled, `render()` returns `text` as `null`. Passing `text ?? undefined` avoids attaching an empty plain-text body. `resend.emails.send()` returns `{ data, error }` and does not throw on API errors. If `error` is not `null`, the script throws an error with the provider message. If delivery succeeds, `data?.id` contains the Resend message ID.

## 4. Verify a sending domain

Resend sends production email only from a verified domain (a domain proved through DNS records). DNS (Domain Name System) records prove domain ownership. Before you verify a domain, use `onboarding@resend.dev` as the `from` address to send test emails to your own address. Follow the [Resend guide](https://resend.com/docs/dashboard/domains/introduction) to add and verify a domain.

## Related

- [Send emails](/integrations/send-emails) for the shared render steps and a SvelteKit server endpoint example
- [Render API reference](/reference/render-api) for every `render()` option
