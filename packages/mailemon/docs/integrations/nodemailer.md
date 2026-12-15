# Send with Nodemailer (SMTP)

> Render a Svelte email with Mailemon and send it through Nodemailer and any SMTP server.

Render a Svelte email template with Mailemon and send it through Nodemailer. Nodemailer delivers both HTML and plain text (a text-only fallback without HTML styling) through any SMTP (Simple Mail Transfer Protocol) server. When you finish, your server script sends a welcome email over SMTP.

## Prerequisites

- An SMTP server host, port, username, and password
- Node.js 24 or later and [Vite server rendering](/reference/vite-plugin) for `./emails/welcome.svelte`

## 1. Install the packages

Install `mailemon` and `nodemailer`.

<!-- npm -->
```bash
npm install mailemon nodemailer
```

<!-- pnpm -->
```bash
pnpm add mailemon nodemailer
```

<!-- yarn -->
```bash
yarn add mailemon nodemailer
```

<!-- bun -->
```bash
bun add mailemon nodemailer
```

If your project uses TypeScript, install `@types/nodemailer` as a dev dependency (a package used only during development and type checking):

<!-- npm -->
```bash
npm install -D @types/nodemailer
```

<!-- pnpm -->
```bash
pnpm add -D @types/nodemailer
```

<!-- yarn -->
```bash
yarn add -D @types/nodemailer
```

<!-- bun -->
```bash
bun add -D @types/nodemailer
```

## 2. Store the SMTP credentials

Store your SMTP host, username, and password in environment variables (secret values outside source code) in `.env`.

<!-- .env -->
```dotenv
SMTP_HOST=smtp.example.com
SMTP_USER=...
SMTP_PASSWORD=...
```

## 3. Render and send the email

Create `send-welcome.ts`. Create a transporter (the Nodemailer client that connects to the mail server). Then render the template with `plainText: true` and call `transporter.sendMail()`.

<!-- send-welcome.ts -->
```ts
import { render } from "mailemon";
import nodemailer from "nodemailer";
import Welcome from "./emails/welcome.svelte";

const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST,
	port: 587,
	auth: {
		user: process.env.SMTP_USER,
		pass: process.env.SMTP_PASSWORD,
	},
});

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});

await transporter.sendMail({
	from: "Acme <hello@acme.dev>",
	to: "ada@example.com",
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});
```

Port `587` uses STARTTLS (a command that upgrades a plain connection to an encrypted TLS connection). TLS (Transport Layer Security) encrypts data between your server and the mail server. If your mail server requires TLS from the start, set `port: 465` and `secure: true`. When `plainText` is not enabled, `render()` returns `text` as `null`. Passing `text ?? undefined` avoids attaching an empty plain-text body. If delivery fails, `transporter.sendMail()` rejects with an error.

## 4. Configure advanced SMTP options

Nodemailer supports extra SMTP configuration, including connection pooling (reusing open connections across emails) and OAuth2 (token-based authentication instead of a password). See the [Nodemailer guide](https://nodemailer.com/smtp) for all options.

## Related

- [Send emails](/integrations/send-emails) for the shared render steps and a SvelteKit server endpoint example
- [Render API reference](/reference/render-api) for every `render()` option
