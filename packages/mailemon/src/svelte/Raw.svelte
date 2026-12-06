<script lang="ts">
	let {
		html,
	}: {
		/** Markup written to the email byte for byte, such as ESP merge tags. It is not escaped. */
		html: string;
	} = $props();
</script>

{@html html}
