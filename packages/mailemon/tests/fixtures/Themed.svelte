<svelte:options css="injected" />

<script lang="ts">
	let { name }: { name: string } = $props();
</script>

<table role="presentation" class="card">
	<tbody>
		<tr>
			<td>
				<p class="greeting">Hi {name}</p>
			</td>
		</tr>
	</tbody>
</table>

<style>
	:global(:root) {
		--surface: #fafafa;
		--ink: #1a1a1a;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--surface: #161616;
			--ink: #ededed;
		}
	}

	.card {
		background-color: var(--surface);
	}

	.greeting {
		color: var(--ink);
	}
</style>
