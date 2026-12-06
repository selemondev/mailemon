<script module lang="ts">
	import { acme } from "./_shared.ts";
	import type { Brand, LineItem, Tax } from "./_shared.ts";

	interface Props {
		brand: Brand;
		email: string;
		receiptNumber: string;
		paidAt: string;
		card: { brand: string; last4: string };
		items: readonly LineItem[];
		tax: Tax;
		currency: string;
		pdfUrl: string;
		locale?: string;
		timeZone?: string;
	}

	export const previewProps: Props = {
		brand: acme,
		email: "ada@example.com",
		receiptNumber: "2041-7730",
		paidAt: "2026-12-06T09:15:00Z",
		card: { brand: "Visa", last4: "4242" },
		items: [
			{ description: "Team plan, monthly", quantity: 4, unitAmount: 1200 },
			{ description: "Extra storage, 100 GB", quantity: 1, unitAmount: 500 },
		],
		tax: { label: "Sales tax (8.625%)", amount: 457 },
		currency: "USD",
		pdfUrl: "https://example.com/billing/receipts/2041-7730.pdf",
	};
</script>

<script lang="ts">
	import { Heading, Link, Spacer, Text } from "mailemon/svelte";

	import Details from "./_details.svelte";
	import Layout from "./_layout.svelte";
	import LineItems from "./_line-items.svelte";
	import { formatDate, formatMoney, subtotalOf } from "./_shared.ts";

	let {
		brand,
		email,
		receiptNumber,
		paidAt,
		card,
		items,
		tax,
		currency,
		pdfUrl,
		locale = "en-US",
		timeZone = "UTC",
	}: Props = $props();

	const total = $derived(formatMoney(subtotalOf(items) + tax.amount, currency, locale));
	const paidOn = $derived(formatDate(paidAt, locale, timeZone));
</script>

<Layout
	title={`Receipt ${receiptNumber} from ${brand.name}`}
	preview={`${brand.name} received ${total} on ${paidOn}. Receipt ${receiptNumber}.`}
	{brand}
	reason={`Sent to ${email} for a payment to ${brand.name}.`}
>
	<Heading class="title">Receipt from {brand.name}</Heading>
	<Text class="figure">{total}</Text>
	<Text class="small muted">Paid on {paidOn}</Text>
	<Spacer height={8} />
	<Details
		details={[
			{ term: "Receipt number", description: receiptNumber },
			{ term: "Card", description: `${card.brand} ending in ${card.last4}` },
		]}
	/>
	<Spacer height={32} />
	<LineItems {items} {tax} totalLabel="Amount paid" {currency} {locale} />
	<Spacer height={32} />
	<Text class="small">
		<Link href={pdfUrl}>Download the PDF receipt</Link>
	</Text>
	<Text class="small muted flush">Replies to this email reach the {brand.name} billing team.</Text>
</Layout>
