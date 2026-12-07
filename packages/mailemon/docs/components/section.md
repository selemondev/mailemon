# Section

> Full-width presentation table with cell padding for vertical bands in an email.

`Section` renders a full-width presentation table with one inner `<td>`. Pass `padding` to pad the inner cell because classic Outlook ignores padding on `<table>`.

## Usage

```svelte preview
<script lang="ts">
	import { Container, Heading, Section, Text } from "mailemon";
</script>

<Section padding="32px 12px">
	<Container padding="40px 36px">
		<Heading>Monthly summary</Heading>
		<Text>Three projects shipped this month.</Text>
	</Container>
</Section>
```

## Props

| Prop       | Type      | Default | Description                         |
| ---------- | --------- | ------- | ----------------------------------- |
| `padding`  | `string`  | —       | CSS padding on the inner `<td>`.    |
| `class`    | `string`  | —       | Extra CSS class names on the table. |
| `style`    | `string`  | —       | Inline CSS on the table.            |
| `children` | `Snippet` | —       | Section content.                    |
