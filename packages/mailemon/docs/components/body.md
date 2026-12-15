# Body

> Full-width email wrapper with page background styling, language, text direction, and article label.

`Body` wraps email content in a full-width presentation table and a `<div role="article" aria-roledescription="email">`. `lang` and `dir` inherit from `render()` options by default so email clients that strip attributes from `<html>` keep language and direction metadata.

## Usage

```svelte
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

Pass `lang` and `dir` directly to override the values passed to `render()`:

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

| Prop       | Type            | Default                    | Description                                         |
| ---------- | --------------- | -------------------------- | --------------------------------------------------- |
| `lang`     | `string`        | `render()` `lang` (`"en"`) | Language code written to the inner article wrapper. |
| `dir`      | `TextDirection` | `render()` `dir` (`"ltr"`) | Text direction (`"ltr"`, `"rtl"`, or `"auto"`).     |
| `label`    | `string`        | None                       | Accessible name written to `aria-label`.            |
| `class`    | `string`        | None                       | Extra CSS class names on the outer `<table>`.       |
| `style`    | `string`        | None                       | Inline CSS on the outer `<table>`.                  |
| `children` | `Snippet`       | None                       | Email body content.                                 |

## CSS tokens

- `--mailemon-background` (default `#f4f4f5`)
- `--mailemon-ink` (default `#1a1a1a`)
- `--mailemon-font`
