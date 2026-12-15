# NotOutlook

> Conditional wrapper that hides markup from classic Outlook on Windows.

`NotOutlook` wraps `children` in a `<mailemon-not-outlook>` marker that `render()` converts into `<!--[if !mso]><!-->...<!--<![endif]-->`.

`mailemon/check` recognizes `<!--[if !mso]>` blocks and omits `outlook-windows-classic` compatibility warnings for CSS and HTML inside `NotOutlook`. Pair `NotOutlook` with [`Outlook`](/components/outlook) to render a classic Outlook fallback.

## Usage

```svelte
<script lang="ts">
	import { NotOutlook, Text } from "mailemon";
</script>

<NotOutlook>
	<Text style="border-radius:8px">
		Hidden in classic Outlook on Windows.
	</Text>
</NotOutlook>
```

## Props

| Prop       | Type      | Default  | Description                                    |
| ---------- | --------- | -------- | ---------------------------------------------- |
| `children` | `Snippet` | Required | Markup hidden from classic Outlook on Windows. |
