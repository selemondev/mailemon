# Plaintext

> Wrapper that includes content only in plain-text output and omits it from HTML emails.

`Plaintext` includes `children` when `plainText: true` is passed to `render()` or `--plain-text` is passed to `mailemon export`, and removes them from the final HTML output. For content shown only in HTML, use [`NotPlaintext`](/components/not-plaintext).

## Usage

```svelte
<script lang="ts">
	import { Plaintext } from "mailemon";
</script>

<Plaintext>
	View this announcement online: https://example.com/release
</Plaintext>
```

## Props

| Prop       | Type      | Default  | Description                                 |
| ---------- | --------- | -------- | ------------------------------------------- |
| `children` | `Snippet` | Required | Content included only in plain-text output. |
