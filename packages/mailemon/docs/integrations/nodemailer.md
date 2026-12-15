# Send with Nodemailer

> Render a Svelte 5 email template with Mailemon and send it through Nodemailer over SMTP.

Render HTML and plain text with `render()` and pass both fields to `transporter.sendMail()`.

## Prerequisites

- SMTP host, port, username, and password
- Node.js `24` or later with [Vite server rendering](/reference/vite-plugin) and `emails/welcome.svelte`

### Install packages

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

For TypeScript projects, install `@types/nodemailer` as a dev dependency:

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

### Set SMTP credentials

Add the SMTP host and credentials to `.env`:

<!-- .env -->
```dotenv
SMTP_HOST=smtp.example.com
SMTP_USER=...
SMTP_PASSWORD=...
```

### Render and send

Create `send-welcome.ts` in a Vite server module or SvelteKit route:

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
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

await transporter.sendMail({
	from: "Acme <hello@acme.example>",
	to: "ada@example.com",
	subject: "Welcome to Acme",
	html,
	text: text ?? undefined,
});
```

Port `587` negotiates STARTTLS automatically. If the SMTP server requires implicit TLS, set `port: 465` and `secure: true`.

### Advanced SMTP configuration

Nodemailer supports connection pooling, OAuth2 authentication, and custom TLS options. See the [Nodemailer SMTP documentation](https://nodemailer.com/smtp).

## Next steps

- [Send emails](/integrations/send-emails): Review SvelteKit endpoint setup and multi-recipient patterns.
- [Render API reference](/reference/render-api): Review all `render()` options and return fields.
