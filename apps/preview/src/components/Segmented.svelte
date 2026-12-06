<script lang="ts" generics="Value extends string | number">
	let {
		label,
		options,
		value,
		onchange,
	}: {
		label: string;
		options: readonly { value: Value; label: string }[];
		value: Value;
		onchange: (value: Value) => void;
	} = $props();

	let group: HTMLDivElement;

	const move = (event: KeyboardEvent, index: number) => {
		const step =
			event.key === "ArrowRight" || event.key === "ArrowDown"
				? 1
				: event.key === "ArrowLeft" || event.key === "ArrowUp"
					? -1
					: 0;
		if (step === 0) return;
		event.preventDefault();
		const next = options[(index + step + options.length) % options.length];
		if (next === undefined) return;
		onchange(next.value);
		group
			.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)
			?.focus();
	};
</script>

<div class="segmented" role="radiogroup" aria-label={label} bind:this={group}>
	{#each options as option, index (option.value)}
		<button
			type="button"
			role="radio"
			aria-checked={option.value === value}
			tabindex={option.value === value ? 0 : -1}
			data-value={option.value}
			onclick={() => onchange(option.value)}
			onkeydown={(event) => move(event, index)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style>
	.segmented {
		display: inline-flex;
		gap: 2px;
		padding: 2px;
		border-radius: 10px;
		background: var(--raised);
	}

	button {
		height: 28px;
		padding: 0 10px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--ink-2);
		font-weight: 500;
		white-space: nowrap;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	button:hover {
		color: var(--ink);
	}

	button[aria-checked="true"] {
		background: var(--surface);
		color: var(--ink);
		box-shadow:
			0 0 0 1px var(--hairline),
			0 1px 2px rgb(0 0 0 / 0.06);
	}

	@media (max-width: 640px) {
		.segmented {
			display: grid;
			grid-template-columns: repeat(6, minmax(0, 1fr));
			width: 100%;
		}

		button {
			grid-column: span 2;
		}

		button:nth-last-child(2):nth-child(3n + 1),
		button:last-child:nth-child(3n + 2) {
			grid-column: span 3;
		}
	}
</style>
