# Preview

> Hidden inbox preview text truncated to 200 Unicode characters and padded to block body leakage.

`Preview` renders hidden preheader text displayed next to the subject line in email clients. It cuts `text` at 200 Unicode characters and pads the remaining length with invisible characters so body copy stays out of the preview. It also sets `data-skip-in-text` and `mso-hide:all`.

Place `Preview` directly before `Body` or at the top of `Body`.

## Usage

```svelte
<script lang="ts">
	import { Body, Container, Heading, Preview, Section } from "mailemon";
</script>

<Preview text="Invoice #1042 for November ($49.00) is ready." />

<Body label="November invoice">
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			<Heading>Invoice #1042</Heading>
		</Container>
	</Section>
</Body>
```

## Props

| Prop      | Type                                               | Default  | Description                                      |
| --------- | -------------------------------------------------- | -------- | ------------------------------------------------ |
| `text`    | `string`                                           | Required | Inbox preview text, truncated at 200 characters. |
| `...rest` | `Omit<HTMLAttributes<HTMLDivElement>, "children">` | None     | Extra attributes forwarded to the `<div>`.       |
