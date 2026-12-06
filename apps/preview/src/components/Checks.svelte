<script lang="ts">
	import { CircleCheck, CircleX, TriangleAlert } from "@lucide/svelte";

	import type { PreviewDiagnostic } from "../lib/api";

	let {
		checks,
	}: {
		checks:
			| { status: "rendering"; diagnostics: readonly PreviewDiagnostic[] | null }
			| { status: "ready"; diagnostics: readonly PreviewDiagnostic[] }
			| { status: "failed" };
	} = $props();

	const URL_PATTERN = /(https?:\/\/[^\s)]+[^\s).,:])/;

	const diagnostics = $derived(checks.status === "failed" ? null : checks.diagnostics);
	const sorted = $derived(
		diagnostics === null
			? []
			: diagnostics.toSorted(
					(first, second) =>
						Number(second.severity === "error") - Number(first.severity === "error"),
				),
	);
	const errors = $derived(sorted.filter((item) => item.severity === "error").length);
	const warnings = $derived(sorted.length - errors);

	const parts = (message: string) =>
		message.split(URL_PATTERN).map((text, index) => ({ text, link: index % 2 === 1 }));
</script>

<section
	class="checks"
	id="checks"
	aria-labelledby="checks-title"
	aria-busy={checks.status === "rendering"}
>
	<header>
		<h2 id="checks-title">Checks</h2>
		{#if diagnostics !== null}
			<span class="mono">
				{errors}
				{errors === 1 ? "error" : "errors"}, {warnings}
				{warnings === 1 ? "warning" : "warnings"}
			</span>
		{/if}
	</header>
	{#if checks.status === "failed"}
		<p class="clear">Checks run again once the template renders.</p>
	{:else if diagnostics === null}
		<ul class="list" aria-hidden="true">
			{#each [0, 1, 2] as row (row)}
				<li class="item placeholder">
					<span class="skeleton" style:width="40%"></span>
					<span class="skeleton" style:width="92%"></span>
					<span class="skeleton" style:width="64%"></span>
				</li>
			{/each}
		</ul>
	{:else if sorted.length === 0}
		<p class="clear">
			<CircleCheck size={16} strokeWidth={1.5} aria-hidden="true" />
			No problems found
		</p>
	{:else}
		<ul class="list">
			{#each sorted as diagnostic (`${diagnostic.rule}\n${diagnostic.message}`)}
				<li class="item">
					<div class="title">
						<span class="severity {diagnostic.severity}">
							{#if diagnostic.severity === "error"}
								<CircleX size={16} strokeWidth={1.5} aria-hidden="true" />
								Error
							{:else}
								<TriangleAlert size={16} strokeWidth={1.5} aria-hidden="true" />
								Warning
							{/if}
						</span>
						<code class="mono rule">{diagnostic.rule}</code>
					</div>
					<p class="message">
						{#each parts(diagnostic.message) as part, index (index)}
							{#if part.link}
								<a href={part.text} target="_blank" rel="noreferrer"
									>{part.text.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a
								>
							{:else}
								{part.text}
							{/if}
						{/each}
					</p>
					{#if diagnostic.affects !== "" || diagnostic.testedAt !== null}
						<dl class="meta">
							{#if diagnostic.affects !== ""}
								<div>
									<dt>Clients</dt>
									<dd>{diagnostic.affects}</dd>
								</div>
							{/if}
							{#if diagnostic.testedAt !== null}
								<div>
									<dt>Tested</dt>
									<dd class="mono">{diagnostic.testedAt}</dd>
								</div>
							{/if}
						</dl>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.checks {
		border: 1px solid var(--hairline);
		border-radius: 12px;
		background: var(--surface);
	}

	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 16px;
		border-bottom: 1px solid var(--hairline);
		color: var(--muted);
	}

	h2 {
		margin: 0;
		color: var(--ink);
		font-size: 14px;
		font-weight: 500;
	}

	.list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.item {
		display: grid;
		gap: 8px;
		padding: 16px;
	}

	.item + .item {
		border-top: 1px solid var(--hairline);
	}

	.placeholder .skeleton {
		height: 12px;
	}

	.title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.severity {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-weight: 500;
	}

	.severity.error {
		color: var(--error);
	}

	.severity.warning {
		color: var(--warning);
	}

	.rule {
		overflow: hidden;
		color: var(--muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.message {
		margin: 0;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.message a {
		color: var(--accent);
		text-underline-offset: 2px;
	}

	.meta {
		display: grid;
		gap: 4px;
		margin: 0;
		color: var(--ink-2);
		font-size: 13px;
	}

	.meta div {
		display: grid;
		grid-template-columns: 56px 1fr;
		gap: 8px;
	}

	.meta dt {
		color: var(--muted);
	}

	.meta dd {
		margin: 0;
	}

	.meta dd.mono {
		font-size: 13px;
		line-height: 20px;
	}

	.clear {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		padding: 16px;
		color: var(--ink-2);
	}

	.clear :global(svg) {
		color: var(--positive);
	}
</style>
