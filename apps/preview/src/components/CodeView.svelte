<script lang="ts">
	import { Check, Copy } from "@lucide/svelte";

	let {
		code,
		shown = code,
		label,
		empty,
		html = false,
	}: {
		code: string;
		shown?: string;
		label: string;
		empty: string;
		html?: boolean;
	} = $props();


	const COPIED_MS = 1600;

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const lines = $derived(shown === "" ? [] : shown.split("\n"));
	const bytes = $derived(new TextEncoder().encode(code).length);

	const copy = async () => {
		await navigator.clipboard.writeText(code);
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => {
			copied = false;
		}, COPIED_MS);
	};
</script>

<section class="code-view" aria-label={label}>
	<header>
		<span class="mono">
			{bytes.toLocaleString("en")} bytes{shown === code ? "" : ", shown formatted"}
		</span>
		<button class="button quiet" type="button" onclick={copy} disabled={code === ""}>
			{#if copied}
				<Check size={16} strokeWidth={1.5} aria-hidden="true" />
				Copied
			{:else}
				<Copy size={16} strokeWidth={1.5} aria-hidden="true" />
				Copy {label}
			{/if}
		</button>
		<span class="visually-hidden" aria-live="polite">{copied ? `${label} copied` : ""}</span>
	</header>
	{#if lines.length === 0}
		<p class="empty">{empty}</p>
	{:else if html}
		{#await import("./HtmlCode.svelte") then { default: HtmlCode }}
			<HtmlCode code={shown} />
		{/await}
	{:else}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0"><code
				>{#each lines as line, index (index)}<span class="line"
						><span class="number" aria-hidden="true">{index + 1}</span><span class="text"
							>{line}</span
						></span
					>{/each}</code
			></pre>
	{/if}
</section>

<style>
	.code-view {
		overflow: hidden;
		border: 1px solid var(--hairline);
		border-radius: 12px;
		background: var(--surface);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 8px 8px 16px;
		border-bottom: 1px solid var(--hairline);
		color: var(--muted);
	}

	pre {
		max-height: 72vh;
		margin: 0;
		padding: 12px 0;
		overflow: auto;
		font-family: var(--font-mono);
		font-size: 12px;
		line-height: 20px;
		font-variant-ligatures: none;
	}

	code {
		display: grid;
		min-width: max-content;
	}

	.line {
		display: grid;
		grid-template-columns: 56px 1fr;
	}

	.number {
		padding-right: 16px;
		color: var(--muted);
		text-align: right;
		user-select: none;
		font-variant-numeric: tabular-nums;
	}

	.text {
		padding-right: 24px;
		white-space: pre;
	}








	.empty {
		margin: 0;
		padding: 48px 16px;
		color: var(--ink-2);
		text-align: center;
	}
</style>
