# Send with Resend

> Render a Svelte 5 email template with Mailemon and send it through Resend.

Render HTML and plain text with `render()` and pass both fields to `resend.emails.send()`.

## Prerequisites

- A Resend account and API key
- Node.js `24` or later with [Vite server rendering](/reference/vite-plugin) and `emails/welcome.svelte`

### Install packages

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

### Set the API key

Add `RESEND_API_KEY` to `.env`:

<!-- .env -->
```dotenv
RESEND_API_KEY=re_...
```

### Render and send

Create `send-welcome.ts` in a Vite server module or SvelteKit route:

<!-- send-welcome.ts -->
```ts
import { render } from "mailemon";
import { Resend } from "resend";
import Welcome from "./emails/welcome.svelte";

const resend = new Resend(process.env.RESEND_API_KEY);

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

const { data, error } = await resend.emails.send({
	from: "Acme <hello@acme.example>",
	to: ["ada@example.com"],
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});

if (error !== null) throw new Error(error.message);
console.log(data?.id);
```

`resend.emails.send()` returns `{ data, error }` rather than throwing on API errors. When `error` is `null`, `data.id` holds the Resend message ID.

### Configure a sending domain

Resend requires a verified domain for production sends. For initial testing to the account owner's address, `onboarding@resend.dev` works as `from`. See the [Resend domain documentation](https://resend.com/docs/dashboard/domains/introduction) to configure DNS records.

## Next steps

- [Send emails](/integrations/send-emails): Review SvelteKit endpoint setup and multi-recipient patterns.
- [Render API reference](/reference/render-api): Review all `render()` options and return fields.
