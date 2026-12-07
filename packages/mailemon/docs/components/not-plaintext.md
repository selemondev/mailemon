# NotPlaintext

> Include content only in the HTML email output and skip it in plain-text extraction.

`NotPlaintext` keeps its children in the final HTML output (unwrapping its wrapper element) and omits them when generating plain text.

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

| Prop       | Type      | Default      | Description                           |
| ---------- | --------- | ------------ | ------------------------------------- |
| `children` | `Snippet` | **Required** | Content included only in HTML output. |
