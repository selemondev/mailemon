<script lang="ts" generics="Value extends string | number">
	import { Check, ChevronDown } from "@lucide/svelte";
	import type { Component } from "svelte";

	let {
		label,
		options,
		value,
		onchange,
		align = "end",
	}: {
		label: string;
		options: readonly {
			value: Value;
			label: string;
			short?: string;
			hint?: string;
			tone?: string;
			icon?: Component<{ size?: number; strokeWidth?: number }>;
		}[];
		value: Value;
		onchange: (value: Value) => void;
		align?: "start" | "end";
	} = $props();

	let open = $state(false);
	let root: HTMLDivElement;
	let trigger: HTMLButtonElement;

	const current = $derived(options.find((option) => option.value === value) ?? options[0]);

	const focusOption = (index: number) => {
		root.querySelectorAll<HTMLElement>('[role="option"]')[index]?.focus();
	};

	const show = () => {
		open = true;
		requestAnimationFrame(() =>
			focusOption(Math.max(0, options.findIndex((option) => option.value === value))),
		);
	};

	const close = (refocus: boolean) => {
		open = false;
		if (refocus) trigger.focus();
	};

	const pick = (next: Value) => {
		onchange(next);
		close(true);
	};

	const onOptionKey = (event: KeyboardEvent, index: number) => {
		const last = options.length - 1;
		const target =
			event.key === "ArrowDown"
				? index === last
					? 0
					: index + 1
				: event.key === "ArrowUp"
					? index === 0
						? last
						: index - 1
					: event.key === "Home"
						? 0
						: event.key === "End"
							? last
							: null;
		if (target !== null) {
			event.preventDefault();
			focusOption(target);
			return;
		}
		if (event.key === "Escape") {
			event.preventDefault();
			close(true);
		} else if (event.key === "Tab") {
			close(false);
		}
	};

	const onWindowPointer = (event: PointerEvent) => {
		if (open && event.target instanceof Node && !root.contains(event.target)) close(false);
	};
</script>

<svelte:window onpointerdown={onWindowPointer} />

<div class="menu-root" class:start={align === "start"} bind:this={root}>
	<button
		class="trigger"
		type="button"
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-label="{label}: {current?.label}"
		bind:this={trigger}
		onclick={() => (open ? close(false) : show())}
		onkeydown={(event) => {
			if (event.key === "ArrowDown" || event.key === "ArrowUp") {
				event.preventDefault();
				show();
			}
		}}
	>
		{#if current?.icon !== undefined}
			<current.icon size={15} strokeWidth={1.75} />
		{:else if current?.tone !== undefined}
			<span class="tone" style:background={current.tone} aria-hidden="true"></span>
		{/if}
		<span class="label">{current?.short ?? current?.label}</span>
		<span class="chevron" aria-hidden="true"><ChevronDown size={14} strokeWidth={1.75} /></span>
	</button>

	{#if open}
		<ul class="menu" role="listbox" aria-label={label}>
			{#each options as option, index (option.value)}
				<li
					role="option"
					tabindex="-1"
					aria-selected={option.value === value}
					onclick={() => pick(option.value)}
					onkeydown={(event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							pick(option.value);
						} else {
							onOptionKey(event, index);
						}
					}}
				>
					{#if option.icon !== undefined}
						<span class="icon" aria-hidden="true"><option.icon size={16} strokeWidth={1.75} /></span>
					{:else if option.tone !== undefined}
						<span class="tone" style:background={option.tone} aria-hidden="true"></span>
					{/if}
					<span class="text">
						<span class="name">{option.label}</span>
						{#if option.hint !== undefined}
							<span class="hint">{option.hint}</span>
						{/if}
					</span>
					{#if option.value === value}
						<span class="check" aria-hidden="true"><Check size={14} strokeWidth={2} /></span>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.menu-root {
		position: relative;
		min-width: 0;
	}

	.trigger {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding: 0 10px;
		border: 1px solid var(--hairline-strong);
		border-radius: 8px;
		background: var(--surface);
		color: var(--ink);
		font-size: 13px;
		font-weight: 500;
		transition: border-color var(--fast) var(--ease);
	}

	.trigger:hover,
	.trigger[aria-expanded="true"] {
		border-color: var(--muted);
	}

	.trigger :global(svg) {
		flex-shrink: 0;
		color: var(--muted);
	}

	.chevron {
		display: flex;
		transition: transform var(--fast) var(--ease);
	}

	.trigger[aria-expanded="true"] .chevron {
		transform: rotate(180deg);
	}

	.trigger {
		width: 100%;
	}

	.label {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-align: left;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tone {
		flex-shrink: 0;
		width: 12px;
		height: 12px;
		border-radius: 4px;
		box-shadow: inset 0 0 0 1px rgb(128 128 128 / 0.35);
	}

	.menu {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		z-index: 20;
		display: grid;
		gap: 2px;
		width: 280px;
		max-width: calc(100vw - 32px);
		max-height: min(420px, 70vh);
		overflow-y: auto;
		margin: 0;
		padding: 4px;
		border: 1px solid var(--hairline-strong);
		border-radius: 8px;
		background: var(--surface);
		box-shadow: 0 8px 20px -8px rgb(0 0 0 / 0.2);
		list-style: none;
		animation: menu-in 120ms var(--ease);
	}

	.start .menu {
		right: auto;
		left: 0;
	}

	li {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 7px 8px;
		border-radius: 5px;
		color: var(--ink);
		cursor: default;
		outline: none;
	}

	li:hover,
	li:focus {
		background: var(--raised);
	}

	.check {
		display: flex;
		margin-left: auto;
		color: var(--ink);
	}

	.icon {
		display: flex;
		color: var(--muted);
	}

	.text {
		display: grid;
		gap: 1px;
		min-width: 0;
	}

	.name {
		font-size: 13px;
		font-weight: 500;
	}

	.hint {
		color: var(--muted);
		font-size: 12px;
	}

	@keyframes menu-in {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.menu {
			animation: none;
		}

		.chevron {
			transition: none;
		}
	}
</style>
