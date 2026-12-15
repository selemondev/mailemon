# WithUrl

> Rewrite relative links and media paths with a base URL and append query parameters.

`WithUrl` rewrites relative URLs and appends query parameters across descendant links, images, media attributes, and classic Outlook VML elements. After rewriting, Mailemon removes the wrapper element.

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

## Rewriting behavior

- Targets `a[href]`, `area[href]`, `img[src, srcset]`, `source[src, srcset]`, `video[src, poster]`, `table[background]`, `td[background]`, `th[background]`, `v:roundrect[href]`, `v:image[src]`, and `v:fill[src]`.
- `base` prefixes relative paths only. Absolute URLs (`https://`, `http://`, `//`) keep their origin.
- `parameters` appends to both relative and absolute URLs while preserving `#hash` fragments. Leading `?` and `&` characters are stripped.
- Leaves `mailto:`, `tel:`, `sms:`, `#`, `data:`, `cid:`, and template merge tags (`{{`, `{%`, `*|`, `%%`, `[[`) unchanged.
- Nested `WithUrl` wrappers apply innermost-first without rewriting the same node twice.

## Props

| Prop         | Type      | Default  | Description                                                          |
| ------------ | --------- | -------- | -------------------------------------------------------------------- |
| `base`       | `string`  | None     | Base URL prepended to relative link and media paths.                 |
| `parameters` | `string`  | None     | Query string appended to link and media URLs, without a leading `?`. |
| `children`   | `Snippet` | Required | Scoped email markup.                                                 |
