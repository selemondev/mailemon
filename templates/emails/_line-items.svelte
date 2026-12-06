<script lang="ts">
	import { Column, Heading, Hr, Row, Text } from "mailemon/svelte";

	import { formatMoney, subtotalOf } from "./_shared.ts";
	import type { LineItem, Tax } from "./_shared.ts";

	let {
		items,
		tax,
		totalLabel,
		currency,
		locale,
	}: {
		items: readonly LineItem[];
		tax: Tax;
		totalLabel: string;
		currency: string;
		locale: string;
	} = $props();

	const money = (amount: number): string => formatMoney(amount, currency, locale);
	const subtotal = $derived(subtotalOf(items));
	const totals = $derived([
		{ label: "Subtotal", amount: subtotal },
		{ label: tax.label, amount: tax.amount },
	]);
</script>

<Heading as="h2" class="subtitle">Summary</Heading>
<Row>
	<Column style="padding:8px 0;vertical-align:top">
		<Text class="small muted flush">Description</Text>
	</Column>
	<Column style="width:128px;padding:8px 0 8px 16px;vertical-align:top;text-align:right">
		<Text class="small muted flush">Amount</Text>
	</Column>
</Row>
<Hr style="margin:0" />
{#each items as item (item.description)}
	<Row>
		<Column style="padding:12px 0;vertical-align:top">
			<Text class="flush">{item.description}</Text>
			<Text class="small muted flush">{item.quantity} × {money(item.unitAmount)}</Text>
		</Column>
		<Column style="width:128px;padding:12px 0 12px 16px;vertical-align:top;text-align:right">
			<Text class="flush">{money(item.quantity * item.unitAmount)}</Text>
		</Column>
	</Row>
	<Hr style="margin:0" />
{/each}
{#each totals as total (total.label)}
	<Row>
		<Column style="padding:8px 0 0;vertical-align:top">
			<Text class="small muted flush">{total.label}</Text>
		</Column>
		<Column style="width:128px;padding:8px 0 0 16px;vertical-align:top;text-align:right">
			<Text class="small muted flush">{money(total.amount)}</Text>
		</Column>
	</Row>
{/each}
<Row>
	<Column style="padding:12px 0 0;vertical-align:top">
		<Text class="strong flush">{totalLabel}</Text>
	</Column>
	<Column style="width:128px;padding:12px 0 0 16px;vertical-align:top;text-align:right">
		<Text class="strong flush">{money(subtotal + tax.amount)}</Text>
	</Column>
</Row>
