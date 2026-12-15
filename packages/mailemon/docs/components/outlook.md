# Outlook

> Conditional wrapper that renders markup only in classic Outlook on Windows.

`Outlook` wraps `children` in a `<mailemon-outlook>` marker that `render()` converts into `<!--[if mso]>...<![endif]-->`. Plain-text extraction skips `Outlook` content automatically.

## Usage

```svelte
<script lang="ts">
	import { NotOutlook, Outlook, Text } from "mailemon";
</script>

<Outlook>
	<Text>Shown only in classic Outlook on Windows.</Text>
</Outlook>
<NotOutlook>
	<Text>Shown in all other email clients.</Text>
</NotOutlook>
```

## Props

| Prop       | Type      | Default  | Description                                         |
| ---------- | --------- | -------- | --------------------------------------------------- |
| `children` | `Snippet` | Required | Markup rendered only in classic Outlook on Windows. |
