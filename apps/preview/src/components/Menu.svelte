<script lang="ts" generics="Value extends string | number">
	import { Check, ChevronDown } from "@lucide/svelte";
	import type { Component } from "svelte";

	type Icon = Component<{ size?: number; strokeWidth?: number }>;

	let {
		label,
		options,
		value,
		onchange,
		align = "end",
		icon,
		dense = false,
	}: {
		label: string;
		options: readonly {
			value: Value;
			label: string;
			hint?: string;
			tone?: string;
			icon?: Icon;
		}[];
		value: Value;
		onchange: (value: Value) => void;
		align?: "start" | "end";
		icon?: Icon;
		dense?: boolean;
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
		class:icon-only={icon !== undefined}
		title={icon === undefined ? undefined : `${label}: ${current?.label}`}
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
		{#if icon !== undefined}
			{@const TriggerIcon = icon}
			<TriggerIcon size={16} strokeWidth={1.5} />
		{:else}
			{#if current?.tone !== undefined}
				<span class="tone" style:background={current.tone} aria-hidden="true"></span>
			{/if}
			<span class="label">{current?.label}</span>
			<span class="chevron" aria-hidden="true"><ChevronDown size={14} strokeWidth={1.75} /></span>
		{/if}
	</button>

	{#if open}
		<ul class="menu" class:dense role="listbox" aria-label={label}>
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
					<span class="check" class:shown={option.value === value} aria-hidden="true">
						<Check size={14} strokeWidth={2} />
					</span>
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

	.trigger.icon-only {
		justify-content: center;
		width: 32px;
		padding: 0;
	}

	.trigger.icon-only :global(svg) {
		color: var(--ink);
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
		grid-auto-rows: max-content;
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
		visibility: hidden;
	}

	.check.shown {
		visibility: visible;
	}

	.icon {
		display: flex;
		color: var(--muted);
	}

	.text {
		display: grid;
		flex: 1;
		gap: 1px;
		min-width: 0;
	}

	.dense li {
		padding: 6px 8px;
	}

	.dense .text {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}

	.dense .hint {
		font-family: var(--font-mono);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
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
