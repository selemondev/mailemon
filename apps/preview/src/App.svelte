<script lang="ts">
	import { CircleX, Moon, RotateCw, Send, Sun } from "@lucide/svelte";
	import { onMount } from "svelte";

	import Checks from "./components/Checks.svelte";
	import CodeView from "./components/CodeView.svelte";
	import EmailFrame from "./components/EmailFrame.svelte";
	import SendDialog from "./components/SendDialog.svelte";
	import Segmented from "./components/Segmented.svelte";
	import { loadSettings, renderTemplate, watchChanges } from "./lib/api";
	import type { Failure, PreviewSettings, RenderedTemplate } from "./lib/api";
	import { formatHtml } from "./lib/format-html";
	import { VIEWS } from "./lib/views";
	import type { ViewId } from "./lib/views";

	type Tab = "email" | "html" | "text";

	type SettingsState =
		| { status: "loading" }
		| { status: "ready"; settings: PreviewSettings }
		| { status: "failed"; failure: Failure };

	type RenderState =
		| { status: "idle" }
		| { status: "loading"; template: string; previous: RenderedTemplate | null }
		| { status: "ready"; template: string; result: RenderedTemplate; at: Date }
		| { status: "failed"; template: string; failure: Failure; at: Date };

	const TABS: readonly { value: Tab; label: string }[] = [
		{ value: "email", label: "Email" },
		{ value: "html", label: "HTML" },
		{ value: "text", label: "Text" },
	];
	const WIDTHS = [390, 600, 1440] as const;
	const WIDTH_OPTIONS = WIDTHS.map((value) => ({ value, label: String(value) }));
	const VIEW_OPTIONS = VIEWS.map((view) => ({ value: view.id, label: view.label }));
	const THEME_KEY = "mailemon-theme";

	const params = new URLSearchParams(location.search);

	let settingsState = $state<SettingsState>({ status: "loading" });
	let renderState = $state<RenderState>({ status: "idle" });
	let selected = $state<string | null>(params.get("template"));
	let view = $state<ViewId>(VIEWS.find((entry) => entry.id === params.get("view"))?.id ?? "light");
	let width = $state<number>(
		WIDTHS.find((entry) => String(entry) === params.get("width")) ??
			(matchMedia("(max-width: 640px)").matches ? 390 : 600),
	);
	let tab = $state<Tab>(TABS.find((entry) => entry.value === params.get("tab"))?.value ?? "email");
	let connected = $state(true);
	let sending = $state(false);
	let note = $state<string | null>(null);
	let theme = $state(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
	let sequence = 0;

	const templates = $derived(
		settingsState.status === "ready" ? settingsState.settings.templates : [],
	);
	const shown = $derived(
		renderState.status === "ready"
			? renderState.result
			: renderState.status === "loading"
				? renderState.previous
				: null,
	);
	const currentView = $derived(VIEWS.find((entry) => entry.id === view) ?? VIEWS[0]);
	const errorCount = $derived(
		shown?.diagnostics.filter((diagnostic) => diagnostic.severity === "error").length ?? 0,
	);
	const warningCount = $derived((shown?.diagnostics.length ?? 0) - errorCount);

	const splitName = (template: string) => {
		const slash = template.lastIndexOf("/");
		return {
			folder: template.slice(0, slash + 1),
			name: template.slice(slash + 1).replace(/\.svelte$/, ""),
		};
	};

	const shortDir = (dir: string) => dir.split(/[\\/]/).slice(-2).join("/");

	const clock = (date: Date) =>
		date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

	const linkTo = (template: string) => {
		const next = new URLSearchParams(location.search);
		next.set("template", template);
		return `?${next}`;
	};

	const render = async (template: string) => {
		const token = ++sequence;
		const previous =
			renderState.status === "ready" && renderState.template === template
				? renderState.result
				: renderState.status === "loading" && renderState.template === template
					? renderState.previous
					: null;
		renderState = { status: "loading", template, previous };
		const result = await renderTemplate(template);
		if (token !== sequence) return;
		renderState = result.ok
			? { status: "ready", template, result: result.value, at: new Date() }
			: { status: "failed", template, failure: result.failure, at: new Date() };
	};

	const refresh = async () => {
		const result = await loadSettings();
		if (!result.ok) {
			if (settingsState.status !== "ready") {
				settingsState = { status: "failed", failure: result.failure };
			}
			return;
		}
		settingsState = { status: "ready", settings: result.value };
		const list = result.value.templates;
		const next = selected !== null && list.includes(selected) ? selected : (list[0] ?? null);
		selected = next;
		if (next === null) renderState = { status: "idle" };
		else await render(next);
	};

	const select = (template: string) => {
		if (template === selected) return;
		selected = template;
		void render(template);
	};

	const toggleTheme = () => {
		theme = theme === "dark" ? "light" : "dark";
		document.documentElement.dataset.theme = theme;
		localStorage.setItem(THEME_KEY, theme);
	};

	$effect(() => {
		const next = new URLSearchParams();
		if (selected !== null) next.set("template", selected);
		next.set("tab", tab);
		next.set("view", view);
		next.set("width", String(width));
		history.replaceState(null, "", `?${next}`);
	});

	$effect(() => {
		document.title = selected === null ? "mailemon preview" : `${splitName(selected).name} · mailemon`;
	});

	onMount(() => {
		void refresh();
		let wasConnected = true;
		return watchChanges(
			() => void refresh(),
			(status) => {
				connected = status;
				if (status && !wasConnected) void refresh();
				wasConnected = status;
			},
		);
	});
</script>

<div class="shell">
	<aside class="sidebar">
		<div class="brand-row">
			<span class="brand">mailemon</span>
			<button
				class="button quiet icon theme-toggle"
				type="button"
				aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
				onclick={toggleTheme}
			>
				{#if theme === "dark"}
					<Sun size={16} strokeWidth={1.5} aria-hidden="true" />
				{:else}
					<Moon size={16} strokeWidth={1.5} aria-hidden="true" />
				{/if}
			</button>
		</div>

		{#if settingsState.status === "ready"}
			<p class="folder mono" title={settingsState.settings.dir}>
				{shortDir(settingsState.settings.dir)}
			</p>
		{/if}

		<nav class="templates" aria-label="Templates">
			{#if settingsState.status === "loading"}
				<ul aria-hidden="true">
					{#each [72, 56, 64] as size (size)}
						<li class="row placeholder"><span class="skeleton" style:width="{size}%"></span></li>
					{/each}
				</ul>
			{:else if templates.length > 0}
				<ul>
					{#each templates as template (template)}
						{@const parts = splitName(template)}
						<li>
							<a
								class="row"
								href={linkTo(template)}
								aria-current={template === selected ? "page" : undefined}
								onclick={(event) => {
									event.preventDefault();
									select(template);
								}}
							>
								{#if parts.folder !== ""}<span class="row-folder">{parts.folder}</span>{/if}<span
									class="row-name">{parts.name}</span
								>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</nav>

		{#if templates.length > 0}
			<label class="template-select">
				<span class="visually-hidden">Template</span>
				<select value={selected} onchange={(event) => select(event.currentTarget.value)}>
					{#each templates as template (template)}
						<option value={template}>{template.replace(/\.svelte$/, "")}</option>
					{/each}
				</select>
			</label>
		{/if}

		<p class="connection" class:offline={!connected} role="status">
			<span class="dot" aria-hidden="true"></span>
			{connected ? "Watching for changes" : "Reconnecting to mailemon dev"}
		</p>
	</aside>

	<main>
		{#if settingsState.status === "failed"}
			<section class="state">
				<h1>The preview server is not responding</h1>
				<p>{settingsState.failure.message}</p>
				<button class="button" type="button" onclick={() => void refresh()}>
					<RotateCw size={16} strokeWidth={1.5} aria-hidden="true" />
					Try again
				</button>
			</section>
		{:else if settingsState.status === "ready" && templates.length === 0}
			<section class="state">
				<h1>No templates in {shortDir(settingsState.settings.dir)}</h1>
				<p>
					Each .svelte file in the folder shows up here, except files and folders that start with
					an underscore.
				</p>
				<p class="mono">{settingsState.settings.dir}</p>
			</section>
		{:else}
			<header class="topbar">
				<div class="heading">
					{#if selected === null}
						<span class="skeleton title-placeholder" aria-hidden="true"></span>
					{:else}
						{@const parts = splitName(selected)}
						<h1>
							{#if parts.folder !== ""}<span class="title-folder">{parts.folder}</span>{/if}{parts.name}
						</h1>
					{/if}
					<p class="meta mono" aria-live="polite">
						{#if renderState.status === "loading"}
							<span>Rendering</span>
						{:else if renderState.status === "failed"}
							<span class="meta-error">Render failed at {clock(renderState.at)}</span>
						{:else if renderState.status === "ready"}
							<span>{renderState.result.bytes.toLocaleString("en")} bytes</span>
							<span>Rendered in {renderState.result.renderMs} ms at {clock(renderState.at)}</span>
							<a href="#checks">
								{errorCount}
								{errorCount === 1 ? "error" : "errors"}, {warningCount}
								{warningCount === 1 ? "warning" : "warnings"}
							</a>
						{/if}
					</p>
				</div>
				<button
					class="button primary"
					type="button"
					disabled={selected === null || settingsState.status !== "ready"}
					onclick={() => (sending = true)}
				>
					<Send size={16} strokeWidth={1.5} aria-hidden="true" />
					Send test
				</button>
			</header>

			<div class="toolbar">
				<div class="tabs" role="tablist" aria-label="Output">
					{#each TABS as entry (entry.value)}
						<button
							type="button"
							role="tab"
							id="tab-{entry.value}"
							aria-controls="panel"
							aria-selected={tab === entry.value}
							tabindex={tab === entry.value ? 0 : -1}
							onclick={() => (tab = entry.value)}
							onkeydown={(event) => {
								if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
								const index = TABS.findIndex((item) => item.value === tab);
								const step = event.key === "ArrowRight" ? 1 : -1;
								const next = TABS[(index + step + TABS.length) % TABS.length];
								if (next === undefined) return;
								tab = next.value;
								document.getElementById(`tab-${next.value}`)?.focus();
							}}
						>
							{entry.label}
						</button>
					{/each}
				</div>
				{#if tab === "email"}
					<div class="controls">
						<Segmented label="View" options={VIEW_OPTIONS} value={view} onchange={(next) => (view = next)} />
						<Segmented
							label="Width in pixels"
							options={WIDTH_OPTIONS}
							value={width}
							onchange={(next) => (width = next)}
						/>
					</div>
				{/if}
			</div>

			{#if tab === "email"}
				<div class="detail">
					<p>{currentView.detail}</p>
					{#if note !== null && renderState.status !== "failed"}
						<p class="note">{note}</p>
					{/if}
				</div>
			{/if}

			<div class="content">
				<div class="primary-pane" id="panel" role="tabpanel" aria-labelledby="tab-{tab}">
					{#if renderState.status === "failed"}
						<section class="failure" role="alert">
							<h2>
								<CircleX size={18} strokeWidth={1.5} aria-hidden="true" />
								{renderState.template} failed to render
							</h2>
							<p class="failure-message mono">{renderState.failure.message}</p>
							{#if renderState.failure.stack !== null}
								<pre class="stack">{renderState.failure.stack}</pre>
							{/if}
							<p class="failure-hint">The preview renders again after the next saved change.</p>
						</section>
					{:else if shown === null}
						<div class="frame-placeholder" aria-label="Rendering the email" role="img">
							<span class="skeleton" style:width="40%"></span>
							<span class="skeleton" style:width="88%"></span>
							<span class="skeleton" style:width="72%"></span>
							<span class="skeleton block"></span>
						</div>
					{:else if tab === "email"}
						<EmailFrame
							html={shown.html}
							{view}
							{width}
							title="{shown.template} in the {currentView.label} view"
							onnote={(next) => (note = next)}
						/>
					{:else if tab === "html"}
						<CodeView
							code={shown.html}
							shown={formatHtml(shown.html)}
							label="HTML"
							empty="The email has no HTML."
						/>
					{:else}
						<CodeView
							code={shown.text}
							label="text"
							empty="The email has no plain text. Text appears here once the template renders words."
						/>
					{/if}
				</div>
				<Checks
					checks={renderState.status === "failed"
						? { status: "failed" }
						: renderState.status === "ready"
							? { status: "ready", diagnostics: renderState.result.diagnostics }
							: { status: "rendering", diagnostics: shown?.diagnostics ?? null }}
				/>
			</div>
		{/if}
	</main>
</div>

{#if settingsState.status === "ready" && selected !== null}
	<SendDialog
		open={sending}
		template={selected}
		mail={settingsState.settings.mail}
		onclose={() => (sending = false)}
	/>
{/if}

<style>
	.shell {
		display: grid;
		grid-template-columns: 248px minmax(0, 1fr);
		min-height: 100dvh;
	}

	.sidebar {
		display: flex;
		flex-direction: column;
		gap: 4px;
		position: sticky;
		top: 0;
		height: 100dvh;
		padding: 16px 12px;
		border-right: 1px solid var(--hairline);
		background: var(--sidebar);
	}

	.brand-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-left: 8px;
	}

	.brand {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.folder {
		margin: 0 0 16px;
		padding-left: 8px;
		overflow: hidden;
		color: var(--muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.templates {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}

	.templates ul {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: flex;
		align-items: center;
		height: 32px;
		padding: 0 8px;
		border-radius: 8px;
		color: var(--ink-2);
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.row:hover {
		background: var(--raised);
		color: var(--ink);
	}

	.row[aria-current="page"] {
		background: var(--surface);
		color: var(--ink);
		font-weight: 500;
		box-shadow: 0 0 0 1px var(--hairline);
	}

	.row-folder {
		color: var(--muted);
		font-weight: 400;
	}

	.row-name {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.row.placeholder .skeleton {
		height: 12px;
	}

	.template-select {
		display: none;
	}

	.connection {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		padding: 8px;
		color: var(--muted);
		font-size: 13px;
	}

	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--positive);
	}

	.connection.offline .dot {
		background: var(--warning);
	}

	main {
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-width: 0;
		padding: 20px 32px 48px;
	}

	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.heading {
		display: grid;
		gap: 4px;
		min-width: 0;
	}

	h1 {
		margin: 0;
		overflow: hidden;
		font-size: 20px;
		line-height: 28px;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.title-folder {
		color: var(--muted);
		font-weight: 400;
	}

	.title-placeholder {
		display: block;
		width: 160px;
		height: 20px;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		min-height: 16px;
		margin: 0;
		color: var(--muted);
	}

	.meta a {
		color: inherit;
		text-underline-offset: 2px;
	}

	.meta a:hover {
		color: var(--ink);
	}

	.meta-error {
		color: var(--error);
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--hairline);
	}

	.tabs {
		display: flex;
		gap: 4px;
	}

	.tabs button {
		height: 32px;
		padding: 0 12px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--ink-2);
		font-weight: 500;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.tabs button:hover {
		background: var(--raised);
		color: var(--ink);
	}

	.tabs button[aria-selected="true"] {
		background: var(--raised);
		color: var(--ink);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.detail {
		display: grid;
		gap: 8px;
		margin-top: -4px;
	}

	.detail p {
		margin: 0;
		color: var(--ink-2);
	}

	.detail .note {
		padding: 8px 12px;
		border-radius: 8px;
		background: var(--warning-soft);
		color: var(--ink);
	}

	.content {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 340px;
		align-items: start;
		gap: 16px;
	}

	.primary-pane {
		min-width: 0;
	}

	.frame-placeholder {
		display: grid;
		gap: 12px;
		padding: 32px;
		border-radius: 12px;
		background: var(--desk);
	}

	.frame-placeholder .skeleton {
		height: 12px;
		background: var(--hairline-strong);
	}

	.frame-placeholder .block {
		width: 100%;
		height: 320px;
		background: var(--hairline);
	}

	.failure {
		display: grid;
		gap: 12px;
		padding: 20px;
		border: 1px solid var(--hairline);
		border-radius: 12px;
		background: var(--surface);
	}

	.failure h2 {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		color: var(--error);
		font-size: 16px;
		line-height: 24px;
		font-weight: 500;
	}

	.failure-message {
		margin: 0;
		color: var(--ink);
		font-size: 13px;
		line-height: 20px;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.stack {
		max-height: 360px;
		margin: 0;
		padding: 12px;
		overflow: auto;
		border-radius: 8px;
		background: var(--raised);
		color: var(--ink-2);
		font-family: var(--font-mono);
		font-size: 12px;
		line-height: 20px;
	}

	.failure-hint {
		margin: 0;
		color: var(--ink-2);
	}

	.state {
		display: grid;
		justify-items: start;
		gap: 12px;
		max-width: 560px;
		margin: 15vh auto 0;
	}

	.state p {
		margin: 0;
		color: var(--ink-2);
	}

	@media (max-width: 1180px) {
		.content {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 860px) {
		.shell {
			grid-template-columns: minmax(0, 1fr);
		}

		.sidebar {
			position: relative;
			height: auto;
			display: grid;
			grid-template-columns: 1fr auto;
			align-items: center;
			gap: 12px;
			padding: 12px 16px;
			border-right: 0;
			border-bottom: 1px solid var(--hairline);
		}

		.brand-row {
			padding-left: 0;
		}

		.folder,
		.templates {
			display: none;
		}

		.connection {
			grid-column: 2;
			grid-row: 1;
			padding: 0 40px 0 0;
		}

		.theme-toggle {
			position: absolute;
			top: 12px;
			right: 12px;
		}

		.template-select {
			display: block;
			grid-column: 1 / -1;
		}

		.template-select select {
			width: 100%;
			height: 40px;
			padding: 0 12px;
			border: 1px solid var(--hairline-strong);
			border-radius: 8px;
			background: var(--surface);
		}

		main {
			padding: 16px 16px 40px;
		}
	}

	@media (max-width: 640px) {
		.topbar {
			align-items: flex-start;
		}

		.controls {
			width: 100%;
		}
	}
</style>
