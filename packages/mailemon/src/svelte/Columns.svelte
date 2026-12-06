<script lang="ts" module>
	import { getContext, setContext } from "svelte";

	export interface ColumnSlot {
		width: number;
		gap: number;
		first: boolean;
	}

	interface ColumnsContext {
		next: () => ColumnSlot;
	}

	const key = Symbol("mailemon-columns");

	export const takeColumnSlot = (): ColumnSlot | undefined => {
		const slot = getContext<ColumnsContext | null | undefined>(key)?.next();
		setContext(key, null);
		return slot;
	};

	const columnWidths = (
		widths: readonly number[] | undefined,
		count: number,
		total: number,
		gap: number,
	): number[] => {
		if (widths === undefined && (!Number.isInteger(count) || count < 1)) {
			throw new RangeError(`Columns needs a whole number of columns of 1 or more, got ${count}.`);
		}
		const result =
			widths?.map((width) => Math.floor(width)) ??
			Array.from({ length: count }, () => Math.floor((total - gap * (count - 1)) / count));
		if (result.length === 0 || result.some((width) => !(width > 0))) {
			throw new RangeError(
				`Columns needs every column wider than 0 pixels, got ${result.join(", ") || "none"}.`,
			);
		}
		return result;
	};
</script>

<script lang="ts">
	import type { Snippet } from "svelte";

	type Layout =
		| {
				/** Number of equal columns. Defaults to 2. */
				columns?: number;
				/** Total width in pixels the columns share. Match the space inside the container. Defaults to 600. */
				width?: number;
				widths?: never;
		  }
		| {
				/** Width of each column in pixels, in order. */
				widths: readonly number[];
				columns?: never;
				width?: never;
		  };

	let {
		columns = 2,
		width = 600,
		widths,
		gap = 0,
		class: className,
		style,
		children,
	}: Layout & {
		/** Space in pixels between side-by-side columns. */
		gap?: number;
		class?: string;
		style?: string;
		children?: Snippet;
	} = $props();

	const slots = $derived(columnWidths(widths, columns, width, gap));
	const total = $derived(slots.reduce((sum, slot) => sum + slot, gap * (slots.length - 1)));
	const outlookOpen = $derived(
		`<!--[if mso]><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:${total}px;"><tr><![endif]-->`,
	);

	let taken = 0;
	setContext<ColumnsContext>(key, {
		next: () => {
			const index = taken;
			const slotWidth = slots[index];
			if (slotWidth === undefined) {
				throw new RangeError(
					`Columns has ${slots.length} columns, but column ${index + 1} was rendered inside it.`,
				);
			}
			taken += 1;
			return { width: slotWidth, gap, first: index === 0 };
		},
	});
</script>

<table role="presentation" width="100%" class={className} {style}>
	<tbody>
		<tr>
			<td style:font-size="0">
				{@html outlookOpen}{@render children?.()}{@html "<!--[if mso]></tr></table><![endif]-->"}
			</td>
		</tr>
	</tbody>
</table>
