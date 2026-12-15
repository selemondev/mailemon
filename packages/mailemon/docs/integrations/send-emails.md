# Send emails

> Render Svelte 5 templates to HTML and plain text, then send them through an email provider or SMTP.

Mailemon renders Svelte 5 templates into HTML and plain text. It does not send mail directly. Pass the strings returned by `render()` to an email provider SDK or an SMTP server.

## Providers

Select a provider guide for installation, credentials, and a runnable server example:

| Provider   | Package                 | Guide                                            |
| ---------- | ----------------------- | ------------------------------------------------ |
| Resend     | `resend`                | [Send with Resend](/integrations/resend)         |
| Postmark   | `postmark`              | [Send with Postmark](/integrations/postmark)     |
| SendGrid   | `@sendgrid/mail`        | [Send with SendGrid](/integrations/sendgrid)     |
| Amazon SES | `@aws-sdk/client-sesv2` | [Send with Amazon SES](/integrations/amazon-ses) |
| Mailgun    | `mailgun.js`            | [Send with Mailgun](/integrations/mailgun)       |
| SMTP       | `nodemailer`            | [Send with Nodemailer](/integrations/nodemailer) |

## Render and hand off

Call `render()` inside a Vite server module or a [SvelteKit server route](/guides/sveltekit-setup) with `plainText: true`:

<!-- render-welcome.ts -->
```ts
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});
```

- Pass `html` to the provider HTML body field and `text ?? undefined` to the plain-text field.
- Set `from`, `to`, and `subject` in the provider call, since Mailemon templates produce message bodies only.
- When `plainText` is omitted or `false`, `result.text` is `null`. Converting `null` to `undefined` prevents attaching an empty plain-text part.

## SvelteKit server endpoint

Keep provider credentials on the server in `.env` and read them through `$env/static/private` or `$env/dynamic/private`. Never render or send mail from browser code.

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
		props: { name: "Ada", startUrl: "https://example.com/start" },
		plainText: true,
	});

	const { error } = await resend.emails.send({
		from: "Acme <hello@acme.example>",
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

## Sending to multiple recipients

- For identical message content, call `render()` once and reuse `html` and `text` across sends.
- For recipient-specific content, call `render()` once per recipient with that recipient's `props`.
- Send one message per recipient or use the provider batch API so recipient addresses stay private.

## Pre-send checks

Combine `result.diagnostics` with [`check(html)`](/reference/check-api) in [unit tests](/testing/check-in-tests) or run `mailemon check` in [CI](/testing/check-in-ci) to catch Gmail clipping, unsupported CSS, accessibility issues, and contrast failures before sending.
