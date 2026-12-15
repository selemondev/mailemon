# Raw

> Write unescaped markup such as ESP merge tags verbatim into the rendered email.

`Raw` outputs `html` byte for byte without escaping. Pass trusted markup or email service provider merge tags only.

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

| Prop   | Type     | Default      | Description              |
| ------ | -------- | ------------ | ------------------------ |
| `html` | `string` | **Required** | Unescaped markup string. |
