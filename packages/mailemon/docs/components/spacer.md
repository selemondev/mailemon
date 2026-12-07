# Spacer

> Fixed vertical pixel space skipped by screen readers and plain-text output.

`Spacer` renders a presentation table cell with an exact pixel height and `mso-line-height-rule: exactly`. It sets `aria-hidden="true"` and `data-skip-in-text` so screen readers and plain-text extraction skip it.

## Usage

```svelte preview
<script lang="ts">
	import { Button, Heading, Spacer, Text } from "mailemon";
</script>

<Heading>Welcome</Heading>
<Text>Your workspace is ready.</Text>
<Spacer height={24} />
<Button href="https://example.com/start">Open workspace</Button>
```

## Props

| Prop     | Type     | Default | Description                         |
| -------- | -------- | ------- | ----------------------------------- |
| `height` | `number` | `16`    | Vertical space in pixels.           |
| `class`  | `string` | —       | Extra CSS class names on the table. |
| `style`  | `string` | —       | Inline CSS on the table.            |
