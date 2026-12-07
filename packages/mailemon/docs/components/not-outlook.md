# NotOutlook

> Hide markup from classic Outlook on Windows using downlevel-revealed MSO comments.

`NotOutlook` wraps `children` in a marker tag that `render()` converts into `<!--[if !mso]><!-->...<!--<![endif]-->`.

`mailemon/check` recognizes `<!--[if !mso]>` blocks and suppresses `outlook-windows-classic` warnings for CSS and HTML placed inside `NotOutlook`.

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

| Prop       | Type      | Default      | Description                         |
| ---------- | --------- | ------------ | ----------------------------------- |
| `children` | `Snippet` | **Required** | Markup hidden from classic Outlook. |
