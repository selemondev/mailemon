# Section

> Full-width presentation table band with inner cell padding for classic Outlook compatibility.

`Section` renders a full-width presentation table with one inner `<td>`. Pass `padding` as a prop rather than inside `style`, since classic Outlook ignores `padding` on `<table>`. Place [`Container`](/components/container) inside `Section` to center content within a full-width band.

## Usage

```svelte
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

| Prop       | Type      | Default | Description                              |
| ---------- | --------- | ------- | ---------------------------------------- |
| `padding`  | `string`  | None    | CSS padding applied to the inner `<td>`. |
| `class`    | `string`  | None    | Extra CSS class names on the `<table>`.  |
| `style`    | `string`  | None    | Inline CSS on the `<table>`.             |
| `children` | `Snippet` | None    | Section content.                         |
