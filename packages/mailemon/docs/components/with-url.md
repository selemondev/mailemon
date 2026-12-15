# WithUrl

> Prefix relative URLs with a base URL and append query parameters across HTML and VML.

`WithUrl` rewrites relative URLs and appends query parameters for all links and media inside `children` during rendering, then removes its wrapper element.

## Usage

```svelte
<script lang="ts">
	import { Button, Img, WithUrl } from "mailemon";
</script>

<WithUrl
	base="https://cdn.example.com/emails"
	parameters="utm_source=email&utm_campaign=welcome"
>
	<Img src="logo.png" alt="Acme" width={120} height={32} />
	<Button href="https://example.com/start">Get started</Button>
</WithUrl>
```

## Rewriting rules

- Rewrites `a[href]`, `area[href]`, `img[src,srcset]`, `source[src,srcset]`, `video[src,poster]`, `table/td/th[background]` and the Outlook VML attributes `v:roundrect[href]`, `v:fill[src]` and `v:image[src]`.
- `base` prefixes relative paths only; absolute `https://` URLs keep their origin.
- `parameters` appends to both relative and absolute URLs while preserving `#hash` fragments. Leading `?` or `&` is stripped automatically.
- Skips `mailto:`, `tel:`, `sms:`, `#`, `data:`, `cid:` and ESP merge tags (`{{`, `{%`, `*|`, `%%`, `[[`).
- Nested `WithUrl` wrappers apply innermost-first without double-rewriting the same node.

## Props

| Prop         | Type      | Default      | Description                                           |
| ------------ | --------- | ------------ | ----------------------------------------------------- |
| `base`       | `string`  | —            | Base URL prepended to relative links and image paths. |
| `parameters` | `string`  | —            | Query string appended to links and image URLs.        |
| `children`   | `Snippet` | **Required** | Scoped email markup.                                  |
