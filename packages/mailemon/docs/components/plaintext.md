# Plaintext

> Include content only in the plain-text email output and strip it from HTML.

`Plaintext` includes its children when `plainText: true` is passed to `render()` (or `--plain-text` to `mailemon export`) and removes them completely from the final HTML output.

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

| Prop       | Type      | Default      | Description                                 |
| ---------- | --------- | ------------ | ------------------------------------------- |
| `children` | `Snippet` | **Required** | Content included only in plain-text output. |
