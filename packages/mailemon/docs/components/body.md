# Body

> Full-width email wrapper table with accessible article landmark, lang and dir.

`Body` wraps the email content in a full-width presentation table and a `<div role="article" aria-roledescription="email">`. It inherits `lang` and `dir` from `render()` options automatically because email clients strip `lang` from `<html>`.

## Usage

```svelte preview
<script lang="ts">
	import { Body, Container, Heading, Preview, Section, Text } from "mailemon";
</script>

<svelte:head>
	<title>Welcome to Acme</title>
</svelte:head>

<Preview text="Your Acme account is ready." />

<Body label="Welcome to Acme">
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			<Heading>Welcome</Heading>
			<Text>Your account is active.</Text>
		</Container>
	</Section>
</Body>
```

### Right-to-left email

```svelte
<Body lang="ar" dir="rtl" label="مرحبا بك في Acme">
	<Section padding="32px 12px">
		<Container padding="40px 36px">
			<Heading>مرحبا بك</Heading>
		</Container>
	</Section>
</Body>
```

## Props

| Prop       | Type                       | Default                  | Description                                                  |
| ---------- | -------------------------- | ------------------------ | ------------------------------------------------------------ |
| `lang`     | `string`                   | `render` `lang` (`"en"`) | Language of the email content.                               |
| `dir`      | `"ltr" \| "rtl" \| "auto"` | `render` `dir` (`"ltr"`) | Text direction of the email content.                         |
| `label`    | `string`                   | —                        | Accessible name read by screen readers as the article label. |
| `class`    | `string`                   | —                        | Extra CSS class names on the outer table.                    |
| `style`    | `string`                   | —                        | Inline CSS on the outer table.                               |
| `children` | `Snippet`                  | —                        | Email content.                                               |

## CSS tokens

- `--mailemon-background` (default `#f4f4f5`)
- `--mailemon-ink` (default `#1a1a1a`)
- `--mailemon-font`
