# NotPlaintext

> Wrapper that renders content in HTML emails while excluding it from plain-text output.

`NotPlaintext` keeps `children` in the rendered HTML email. Plain-text extraction skips `children` when `plainText: true` is passed to `render()` or `--plain-text` is passed to `mailemon export`. For content shown only in plain text, use [`Plaintext`](/components/plaintext).

## Usage

```svelte
<script lang="ts">
	import { Img, NotPlaintext } from "mailemon";
</script>

<NotPlaintext>
	<Img src="https://example.com/divider.png" alt="" width={520} height={12} />
</NotPlaintext>
```

## Props

| Prop       | Type      | Default  | Description                                              |
| ---------- | --------- | -------- | -------------------------------------------------------- |
| `children` | `Snippet` | Required | Content kept in HTML output and omitted from plain text. |
