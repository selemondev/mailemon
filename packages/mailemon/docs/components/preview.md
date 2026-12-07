# Preview

> Hidden inbox preview text shown after the subject line, padded to 200 characters.

`Preview` renders the snippet text email clients display after the subject line in the inbox list. It truncates `text` to 200 Unicode characters, pads the remainder with invisible characters so body text does not leak into the inbox preview, and sets `data-skip-in-text`.

Place `Preview` before `Body` or at the top of `Body`.

## Usage

```svelte
<script lang="ts">
	import { Body, Container, Heading, Preview, Section } from "mailemon";
</script>

<Preview text="Your Acme invoice for November ($49.00) is ready." />

<Body label="November invoice">
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			<Heading>Invoice #1042</Heading>
		</Container>
	</Section>
</Body>
```

## Props

| Prop      | Type                                               | Default      | Description                                |
| --------- | -------------------------------------------------- | ------------ | ------------------------------------------ |
| `text`    | `string`                                           | **Required** | Inbox preview text, cut at 200 characters. |
| `...rest` | `Omit<HTMLAttributes<HTMLDivElement>, "children">` | —            | Extra attributes forwarded to the `<div>`. |
