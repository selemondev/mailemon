<script lang="ts">
	let {
		height = 16,
		class: className,
		style,
	}: {
		/** Vertical space in pixels. */
		height?: number;
		class?: string;
		style?: string;
	} = $props();
</script>

<table role="presentation" width="100%" class={className} {style} data-skip-in-text>
	<tbody>
		<tr>
			<td
				aria-hidden="true"
				{height}
				style:height={`${height}px`}
				style:font-size="0"
				style:line-height="0"
				style:mso-line-height-rule="exactly">&nbsp;</td
			>
		</tr>
	</tbody>
</table>
