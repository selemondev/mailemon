<script module lang="ts">
	import { acme } from "./_shared.ts";
	import type { Brand, LineItem, Party, Tax } from "./_shared.ts";

	interface Props {
		brand: Brand;
		email: string;
		invoiceNumber: string;
		issuedAt: string;
		dueAt: string;
		billedTo: Party;
		from: Party;
		items: readonly LineItem[];
		tax: Tax;
		currency: string;
		payUrl: string;
		pdfUrl: string;
		locale?: string;
		timeZone?: string;
	}

	export const previewProps: Props = {
		brand: acme,
		email: "billing@northwind.example",
		invoiceNumber: "INV-2026-0142",
		issuedAt: "2026-12-06T00:00:00Z",
		dueAt: "2026-12-20T00:00:00Z",
		billedTo: {
			name: "Northwind B.V.",
			lines: ["Keizersgracht 520", "1017 EK Amsterdam, Netherlands", "VAT NL812345678B01"],
		},
		from: {
			name: "Acme Europe B.V.",
			lines: ["Herengracht 182", "1016 BR Amsterdam, Netherlands", "VAT NL859123456B01"],
		},
		items: [
			{ description: "Team plan, annual", quantity: 12, unitAmount: 9600 },
			{ description: "Onboarding session", quantity: 1, unitAmount: 25000 },
		],
		tax: { label: "VAT (21%)", amount: 29442 },
		currency: "EUR",
		payUrl: "https://example.com/billing/invoices/INV-2026-0142/pay",
		pdfUrl: "https://example.com/billing/invoices/INV-2026-0142.pdf",
	};
</script>

<script lang="ts">
	import { Button, Column, Columns, Heading, Link, Spacer, Text } from "mailemon/svelte";

	import Details from "./_details.svelte";
	import Layout from "./_layout.svelte";
	import LineItems from "./_line-items.svelte";
	import { formatDate, formatMoney, subtotalOf } from "./_shared.ts";

	let {
		brand,
		email,
		invoiceNumber,
		issuedAt,
		dueAt,
		billedTo,
		from,
		items,
		tax,
		currency,
		payUrl,
		pdfUrl,
		locale = "en-US",
		timeZone = "UTC",
	}: Props = $props();

	const total = $derived(formatMoney(subtotalOf(items) + tax.amount, currency, locale));
	const dueOn = $derived(formatDate(dueAt, locale, timeZone));
	const parties = $derived([
		{ heading: "Billed to", party: billedTo },
		{ heading: "From", party: from },
	]);
</script>

<Layout
	title={`Invoice ${invoiceNumber} from ${brand.name}`}
	preview={`Invoice ${invoiceNumber} for ${total} is due on ${dueOn}.`}
	{brand}
	reason={`Sent to ${email} as the billing contact on invoice ${invoiceNumber}.`}
>
	<Heading class="title">Invoice from {brand.name}</Heading>
	<Text class="figure">{total}</Text>
	<Text class="small muted">Due on {dueOn}</Text>
	<Button href={payUrl} paddingX={24} radius={8} style="font-weight:600">Pay this invoice</Button>
	<Spacer height={32} />
	<Details
		details={[
			{ term: "Invoice number", description: invoiceNumber },
			{ term: "Issued on", description: formatDate(issuedAt, locale, timeZone) },
		]}
	/>
	<Spacer height={24} />
	<Columns width={510} gap={24}>
		{#each parties as { heading, party } (heading)}
			<Column>
				<Text class="small muted flush">{heading}</Text>
				<Text class="small strong flush">{party.name}</Text>
				{#each party.lines as line (line)}
					<Text class="small flush">{line}</Text>
				{/each}
				<Spacer height={16} />
			</Column>
		{/each}
	</Columns>
	<Spacer height={16} />
	<LineItems {items} {tax} totalLabel="Amount due" {currency} {locale} />
	<Spacer height={32} />
	<Text class="small">
		<Link href={pdfUrl}>Download the PDF invoice</Link>
	</Text>
	<Text class="small muted flush">Replies to this email reach the {brand.name} billing team.</Text>
</Layout>
