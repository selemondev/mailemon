# Send with Amazon SES

> Render a Svelte 5 email template with Mailemon and send it through Amazon SES.

Render HTML and plain text with `render()` and send a `SendEmailCommand` through `SESv2Client`.

## Prerequisites

- An AWS account with Amazon SES enabled and a verified sender identity
- Node.js `24` or later with [Vite server rendering](/reference/vite-plugin) and `emails/welcome.svelte`

### Install packages

<!-- npm -->
```bash
npm install mailemon @aws-sdk/client-sesv2
```

<!-- pnpm -->
```bash
pnpm add mailemon @aws-sdk/client-sesv2
```

<!-- yarn -->
```bash
yarn add mailemon @aws-sdk/client-sesv2
```

<!-- bun -->
```bash
bun add mailemon @aws-sdk/client-sesv2
```

### Configure AWS credentials

For local development, set `AWS_REGION`, `AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY` in `.env`. On AWS compute environments, `SESv2Client` reads credentials from the attached IAM role automatically.

<!-- .env -->
```dotenv
AWS_REGION=eu-west-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

### Render and send

Create `send-welcome.ts` in a Vite server module or SvelteKit route:

<!-- send-welcome.ts -->
```ts
import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2";
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const ses = new SESv2Client({ region: process.env.AWS_REGION });

const { html, text } = await render(Welcome, {
	props: { name: "Ada", startUrl: "https://example.com/start" },
	plainText: true,
});

await ses.send(
	new SendEmailCommand({
		FromEmailAddress: "Acme <hello@acme.example>",
		Destination: { ToAddresses: ["ada@example.com"] },
		Content: {
			Simple: {
				Subject: { Data: "Welcome to Acme" },
				Body: {
					Html: { Data: html },
					Text: text === null ? undefined : { Data: text },
				},
			},
		},
	}),
);
```

`SESv2Client` wraps each body field in `{ Data }`. Passing `undefined` when `text` is `null` avoids sending an empty plain-text part.

### Configure sender identity and production access

Amazon SES requires a verified domain or email address identity. See [Creating and verifying identities in Amazon SES](https://docs.aws.amazon.com/ses/latest/dg/creating-identities.html).

New Amazon SES accounts start in sandbox mode and can send only to verified recipient addresses. Follow [Requesting production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html) before sending to external recipients.

## Next steps

- [Send emails](/integrations/send-emails): Review SvelteKit endpoint setup and multi-recipient patterns.
- [Render API reference](/reference/render-api): Review all `render()` options and return fields.
