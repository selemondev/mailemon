# Send with Amazon SES

> Render a Svelte email with Mailemon and send it through Amazon SES.

Render a Svelte email template with Mailemon and send it through Amazon SES (Simple Email Service). Amazon SES delivers both HTML and plain text (a text-only fallback without HTML styling). When you finish, your server script sends a welcome email with the Amazon SES client.

## Prerequisites

- An AWS account with Amazon SES enabled in your chosen region
- A verified sender email address or domain in Amazon SES
- Node.js 24 or later and [Vite server rendering](/reference/vite-plugin) for `./emails/welcome.svelte`

## 1. Install the packages

Install `mailemon` and the `@aws-sdk/client-sesv2` SDK (software development kit).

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

## 2. Configure AWS credentials

The AWS SDK reads credentials from environment variables (secret values kept outside your source code). In production on AWS, it can also read an IAM role (a permission profile attached to your compute environment). For local development, store your SES region and access keys in `.env`.

<!-- .env -->
```dotenv
AWS_REGION=eu-west-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

Replace `eu-west-1` with the AWS region of your SES account.

## 3. Render and send the email

Create `send-welcome.ts`. Call `render()` with `plainText: true`, then send a `SendEmailCommand` through `SESv2Client`.

<!-- send-welcome.ts -->
```ts
import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2";
import { render } from "mailemon";
import Welcome from "./emails/welcome.svelte";

const ses = new SESv2Client({ region: process.env.AWS_REGION });

const { html, text } = await render(Welcome, {
	props: { name: "Ada" },
	plainText: true,
});

await ses.send(
	new SendEmailCommand({
		FromEmailAddress: "Acme <hello@acme.dev>",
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

`SESv2Client` wraps each body field in a `{ Data }` object. If `text` is `null`, the example passes `undefined` for `Text` so Amazon SES does not attach an empty plain-text part. If Amazon SES accepts the email, `ses.send()` resolves. If the request fails, `ses.send()` rejects with an AWS SDK error.

## 4. Verify an identity and leave the sandbox

Amazon SES sends email only from a verified identity. An identity is either a domain proved through DNS (Domain Name System) records or a verified email address. Follow the [Amazon SES guide](https://docs.aws.amazon.com/ses/latest/dg/creating-identities.html) to verify a sender.

Every new Amazon SES account starts in the sandbox (a restricted test mode that delivers email only to verified recipient addresses). Before you send email to customers, [request production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).

## Related

- [Send emails](/integrations/send-emails) for the shared render steps and a SvelteKit server endpoint example
- [Render API reference](/reference/render-api) for every `render()` option
