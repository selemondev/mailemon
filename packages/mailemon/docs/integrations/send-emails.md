# Send emails

> Render a Svelte email template to HTML and plain text with Mailemon, then send it through an email provider.

Mailemon renders Svelte 5 email templates into HTML and plain text (a text-only fallback without HTML styling). It does not send email. You pass the rendered output from `render()` to an email provider or an SMTP (Simple Mail Transfer Protocol) mail server.

## Render and hand off the email

Import the template in a Vite server module or a [SvelteKit endpoint](/guides/sveltekit-setup). Node.js cannot import a `.svelte` file directly.

1. Call `render()` on the server with `plainText: true` and your component `props` (input values passed to the Svelte component)
2. Pass `html` to the HTML body field and `text ?? undefined` to the plain-text body field of the provider
3. Set the subject, sender address, and recipient addresses in the provider call because Mailemon templates contain only the message body

<!-- render-welcome.ts -->
```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});
```

`render()` returns an object with `html` (a complete HTML document string) and `text`. When `plainText` is `true`, `text` is a string. When `plainText` is `false` or omitted, `text` is `null`. Passing `text ?? undefined` converts `null` to `undefined` so the provider does not attach an empty plain-text part.

## Send from server code

An API key (a secret token that authenticates requests to an email provider) must stay on the server. Never render or send email from browser code. Run render and send calls in a server endpoint or a form action (a server function that handles form input). For slower tasks, run them in a background job (a task that runs outside a web request).

In SvelteKit 3, use the [`#lib` import alias](/guides/sveltekit-setup) and store the API key in an environment variable (a secret value outside source code, such as in `.env`). Import private keys from `$env/static/private` or `$env/dynamic/private`. The example below renders a template and sends it with Resend from a SvelteKit `+server.ts` endpoint:

<!-- src/routes/api/welcome/+server.ts -->
```ts
// @filename: env.d.ts
declare module "$env/static/private" {
	export const RESEND_API_KEY: string;
}
// @filename: index.ts
// ---cut---
import { RESEND_API_KEY } from "$env/static/private";
import { render } from "mailemon";
import { Resend } from "resend";
import Welcome from "#lib/emails/welcome.svelte";

const resend = new Resend(RESEND_API_KEY);

export const POST = async () => {
	const { html, text } = await render(Welcome, {
		props: { name: "Ada" },
		plainText: true,
	});

	const { error } = await resend.emails.send({
		from: "Acme <hello@acme.dev>",
		to: ["ada@example.com"],
		subject: "Welcome to Acme",
		html,
		text: text ?? undefined,
	});

	if (error !== null) {
		return Response.json({ error: error.message }, { status: 500 });
	}
	return Response.json({ ok: true });
};
```

If Resend returns an error, the endpoint replies with HTTP status `500`. If delivery succeeds, it replies with `{ ok: true }`.

## Send to many recipients

Choose how you render based on whether recipients receive the same message or custom content:

- For identical content, call `render()` once and reuse the same `html` and `text` strings
- For custom content per recipient, call `render()` separately for each recipient
- To keep addresses private, send one message per recipient or use the provider batch API (an endpoint for multiple individual messages)

## Check HTML before you send

Call [`check()`](/reference/check-api) on the rendered HTML in tests or CI (continuous integration, automated checks that run on every commit). It finds Gmail clipping (when Gmail hides the bottom of a large email), unsupported CSS, and contrast errors before delivery.

## Choose a provider

Select a provider guide to install its SDK (software development kit), store its credentials, and send an email:

| Provider        | Package                 | Guide                                                   |
| --------------- | ----------------------- | ------------------------------------------------------- |
| Resend          | `resend`                | [Send with Resend](/integrations/resend)                |
| Postmark        | `postmark`              | [Send with Postmark](/integrations/postmark)            |
| SendGrid        | `@sendgrid/mail`        | [Send with SendGrid](/integrations/sendgrid)            |
| Amazon SES      | `@aws-sdk/client-sesv2` | [Send with Amazon SES](/integrations/amazon-ses)        |
| Mailgun         | `mailgun.js`            | [Send with Mailgun](/integrations/mailgun)              |
| Any SMTP server | `nodemailer`            | [Send with Nodemailer (SMTP)](/integrations/nodemailer) |
