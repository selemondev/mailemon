<script lang="ts">
	import {
		CircleX,
		Code,
		Laptop,
		Mail,
		Maximize2,
		Monitor,
		Moon,
		RotateCw,
		Smartphone,
		Sun,
		Tablet,
	} from "@lucide/svelte";
	import { onMount } from "svelte";

	import CodeView from "./components/CodeView.svelte";
	import EmailFrame from "./components/EmailFrame.svelte";
	import Menu from "./components/Menu.svelte";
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
	const SIZES = [
		{ value: 0, label: "Full width", short: "Fill", hint: "Fills the preview", icon: Maximize2 },
		{ value: 600, label: "Email", short: "600", hint: "600 px, the usual email width", icon: Mail },
		{ value: 360, label: "Galaxy S24", short: "360", hint: "360 px", icon: Smartphone },
		{ value: 375, label: "iPhone SE", short: "375", hint: "375 px", icon: Smartphone },
		{ value: 402, label: "iPhone 16 Pro", short: "402", hint: "402 px", icon: Smartphone },
		{ value: 412, label: "Pixel 9", short: "412", hint: "412 px", icon: Smartphone },
		{ value: 440, label: "iPhone 16 Pro Max", short: "440", hint: "440 px", icon: Smartphone },
		{ value: 744, label: "iPad mini", short: "744", hint: "744 px", icon: Tablet },
		{ value: 820, label: "iPad Air", short: "820", hint: "820 px", icon: Tablet },
		{ value: 1280, label: "Laptop", short: "1280", hint: "1280 px", icon: Laptop },
		{ value: 1440, label: "Desktop", short: "1440", hint: "1440 px", icon: Monitor },
	] as const;
	const VIEW_OPTIONS = VIEWS.map((entry) => ({
		value: entry.id,
		label: entry.label,
		hint: entry.hint,
		tone: entry.tone,
	}));
	const THEME_KEY = "mailemon-theme";

	const params = new URLSearchParams(location.search);

	let settingsState = $state<SettingsState>({ status: "loading" });
	let renderState = $state<RenderState>({ status: "idle" });
	let selected = $state<string | null>(params.get("template"));
	let view = $state<ViewId>(VIEWS.find((entry) => entry.id === params.get("view"))?.id ?? "light");
	let width = $state<number>(
		SIZES.find((entry) => String(entry.value) === params.get("width"))?.value ??
			(matchMedia("(max-width: 640px)").matches ? 0 : 600),
	);
	let tab = $state<Tab>(TABS.find((entry) => entry.value === params.get("tab"))?.value ?? "email");
	let editing = $state(params.get("edit") === "1");
	let changed = $state(0);
	let connected = $state(true);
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
		if (
			settingsState.status === "ready" &&
			settingsState.settings.appVersion !== result.value.appVersion
		) {
			location.reload();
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
		if (editing) next.set("edit", "1");
		history.replaceState(null, "", `?${next}`);
	});

	$effect(() => {
		document.title = selected === null ? "Mailemon preview" : `${splitName(selected).name} · Mailemon`;
	});

	onMount(() => {
		void refresh();
		let wasConnected = true;
		return watchChanges(
			() => {
				changed += 1;
				void refresh();
			},
			(status) => {
				connected = status;
				if (status && !wasConnected) void refresh();
				wasConnected = status;
			},
		);
	});
</script>

<div class="shell" class:editing={editing && selected !== null}>
	<aside class="sidebar">
		<div class="brand-row">
			<span class="brand">Mailemon</span>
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
			<div class="template-select">
				<Menu
					label="Template"
					align="start"
					options={templates.map((template) => ({
						value: template,
						label: template.replace(/\.svelte$/, ""),
					}))}
					value={selected ?? ""}
					onchange={(next) => select(next)}
				/>
			</div>
		{/if}

		{#if !connected}
			<p class="connection" role="status">
				<span class="dot" aria-hidden="true"></span>
				Reconnecting to mailemon dev
			</p>
		{/if}
	</aside>

	{#if editing && selected !== null}
		{#await import("./components/Editor.svelte") then { default: Editor }}
			<Editor template={selected} {changed} />
		{/await}
	{/if}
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
			<header class="bar">
				<div class="title">
					{#if selected === null}
						<span class="skeleton title-placeholder" aria-hidden="true"></span>
					{:else}
						{@const parts = splitName(selected)}
						<h1>
							{#if parts.folder !== ""}<span class="title-folder">{parts.folder}/</span>{/if}{parts.name}
						</h1>
					{/if}
					<span class="meta mono" aria-live="polite">
						{#if renderState.status === "loading"}
							Rendering
						{:else if renderState.status === "failed"}
							<span class="meta-error">Failed</span>
						{:else if renderState.status === "ready"}
							{(renderState.result.bytes / 1000).toFixed(1)} KB
						{/if}
					</span>
				</div>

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

				<div class="controls">
					{#if tab === "email"}
						<Menu label="View" options={VIEW_OPTIONS} value={view} onchange={(next) => (view = next)} />
						<Menu label="Size" options={SIZES} value={width} onchange={(next) => (width = next)} />
					{/if}
				</div>

				<div class="actions">
					<button
						class="button"
						type="button"
						aria-pressed={editing}
						disabled={selected === null}
						onclick={() => (editing = !editing)}
					>
						<Code size={16} strokeWidth={1.5} aria-hidden="true" />
						<span class="button-text">{editing ? "Done" : "Edit"}</span>
					</button>
				</div>
			</header>

			<div class="content">
				<div class="primary-pane" id="panel" role="tabpanel" aria-labelledby="tab-{tab}">
					{#if tab === "email" && note !== null && renderState.status !== "failed"}
						<p class="note">{note}</p>
					{/if}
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
							html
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
			</div>
		{/if}
	</main>
</div>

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
		background: var(--warning);
	}

	main {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		min-width: 0;
		height: 100dvh;
		container-type: inline-size;
	}

	.bar {
		display: grid;
		grid-template-areas: "title tabs controls actions";
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 8px 12px;
		min-height: 56px;
		padding: 10px 16px 10px 20px;
		border-bottom: 1px solid var(--hairline);
	}

	.title {
		grid-area: title;
		display: flex;
		align-items: baseline;
		gap: 10px;
		min-width: 0;
	}

	h1 {
		margin: 0;
		overflow: hidden;
		font-size: 14px;
		line-height: 20px;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.title-folder {
		color: var(--muted);
		font-weight: 400;
	}

	.title-placeholder {
		display: block;
		width: 120px;
		height: 14px;
	}

	.meta {
		flex-shrink: 0;
		color: var(--muted);
		font-size: 12px;
	}

	.meta-error {
		color: var(--error);
	}

	.tabs {
		grid-area: tabs;
		display: flex;
		gap: 2px;
		padding: 2px;
		border-radius: 8px;
		background: var(--raised);
	}

	.tabs button {
		height: 26px;
		padding: 0 12px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: var(--muted);
		font-size: 13px;
		font-weight: 500;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.tabs button:hover {
		color: var(--ink);
	}

	.tabs button[aria-selected="true"] {
		background: var(--surface);
		color: var(--ink);
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.06);
	}

	.controls {
		grid-area: controls;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 8px;
		min-width: 0;
	}

	.actions {
		grid-area: actions;
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 4px;
	}


	.button[aria-pressed="true"] {
		background: var(--raised);
	}

	.note {
		margin: 0 0 16px;
		padding: 8px 12px;
		border-radius: 8px;
		background: var(--warning-soft);
		color: var(--ink);
		font-size: 13px;
	}

	.content {
		display: grid;
		min-height: 0;
	}

	@container (max-width: 940px) {
		.bar {
			grid-template-areas:
				"title actions"
				"tabs controls";
			grid-template-columns: minmax(0, 1fr) auto;
		}

		.tabs {
			justify-self: start;
		}
	}

	@container (max-width: 460px) {
		.button-text {
			display: none;
		}

		.actions .button {
			width: 32px;
			padding: 0;
		}
	}

	@container (max-width: 520px) {
		.bar {
			grid-template-areas:
				"title actions"
				"tabs tabs"
				"controls controls";
		}

		.controls {
			justify-content: stretch;
		}

		.controls > :global(*) {
			flex: 1;
		}
	}

	.primary-pane {
		min-width: 0;
		min-height: 0;
		overflow: auto;
		padding: 24px;
		background: var(--desk);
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

	.shell.editing {
		grid-template-columns: minmax(360px, 0.8fr) minmax(0, 1fr);
	}

	.shell.editing .sidebar {
		display: none;
	}

	.shell.editing :global(.editor) {
		position: sticky;
		top: 0;
		height: 100dvh;
	}



	@media (max-width: 1180px) {
		main {
			height: auto;
		}


		.primary-pane {
			overflow: visible;
		}
	}

	@media (max-width: 860px) {
		.shell,
		.shell.editing {
			grid-template-columns: minmax(0, 1fr);
		}

		.shell.editing :global(.editor) {
			position: relative;
			height: 60dvh;
			border-right: 0;
			border-bottom: 1px solid var(--hairline);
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
			grid-column: 1 / -1;
			padding-left: 0;
		}

		.templates {
			display: none;
		}

		.connection {
			grid-column: 1 / -1;
			padding: 0;
		}

		.template-select {
			display: block;
			grid-column: 1 / -1;
		}




		.primary-pane {
			padding: 16px;
		}
	}

</style>
