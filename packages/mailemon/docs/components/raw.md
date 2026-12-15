# Raw

> Insert unescaped HTML or email service provider merge tags verbatim into rendered output.

`Raw` writes `html` directly into the email markup byte for byte without HTML escaping. Use `Raw` for email service provider merge tags or trusted markup fragments.

> Do not pass untrusted user input to `html`. Markup is written directly into
> the email without escaping or sanitization.

## Usage

```svelte
<script lang="ts">
	import { Raw, Text } from "mailemon";
</script>

<Text>
	<Raw html={'<a href="{{ unsubscribe_url }}">Unsubscribe</a>'} />
</Text>
```

## Props

| Prop   | Type     | Default  | Description                               |
| ------ | -------- | -------- | ----------------------------------------- |
| `html` | `string` | Required | Unescaped markup string written verbatim. |
