<script lang="ts">
	import {
		autocompletion,
		closeBrackets,
		closeBracketsKeymap,
		completionKeymap,
		type CompletionContext,
		type CompletionResult,
	} from "@codemirror/autocomplete";
	import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
	import { typescriptLanguage } from "@codemirror/lang-javascript";
	import { bracketMatching, indentOnInput, syntaxHighlighting } from "@codemirror/language";
	import { EditorState } from "@codemirror/state";
	import { drawSelection, EditorView, hoverTooltip, keymap, lineNumbers } from "@codemirror/view";
	import { highlightCode } from "@lezer/highlight";
	import { svelte } from "@replit/codemirror-lang-svelte";
	import { onDestroy } from "svelte";

	import { loadSource, loadTypeHovers, READ_ONLY, saveSource, type TypeHover } from "../lib/api.ts";
	import { highlight, svelteBlocks, theme } from "../lib/code-style.ts";

	let { template, changed }: { template: string; changed: number } = $props();

	type Status = "loading" | "saved" | "editing" | "saving" | "failed";

	const COMPONENTS = [
		"Body",
		"Button",
		"CodeBlock",
		"CodeInline",
		"Column",
		"Columns",
		"Container",
		"Font",
		"Heading",
		"Hr",
		"Img",
		"Link",
		"Markdown",
		"NotOutlook",
		"NotPlaintext",
		"Outlook",
		"OutlookBackground",
		"Plaintext",
		"Preview",
		"Raw",
		"Row",
		"Section",
		"Spacer",
		"Text",
		"WithUrl",
	];

	let host: HTMLDivElement;
	let view: EditorView | null = null;
	let status = $state<Status>("loading");
	let message = $state<string | null>(null);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let lastSaved = "";

	const completeComponents = (context: CompletionContext): CompletionResult | null => {
		const word = context.matchBefore(/<[A-Z]\w*/);
		if (word === null) return null;
		return {
			from: word.from + 1,
			options: COMPONENTS.map((name) => ({ label: name, type: "class", detail: "mailemon" })),
		};
	};


	const typeLine = (text: string): HTMLElement => {
		const code = document.createElement("pre");
		highlightCode(
			text,
			typescriptLanguage.parser.parse(text),
			highlight,
			(part, classes) => {
				const span = document.createElement("span");
				span.textContent = part;
				if (classes !== "") span.className = classes;
				code.append(span);
			},
			() => code.append("\n"),
		);
		return code;
	};

	const typeTooltips = (hovers: readonly TypeHover[]) =>
		hoverTooltip(
			(_view, pos) => {
				const hit = hovers.find((hover) => pos >= hover.from && pos <= hover.to);
				if (hit === undefined) return null;
				return {
					pos: hit.from,
					end: hit.to,
					above: true,
					create: () => {
						const dom = document.createElement("div");
						dom.className = "cm-type-hover";
						dom.append(typeLine(hit.text));
						if (hit.doc !== "") {
							const doc = document.createElement("p");
							doc.textContent = hit.doc;
							dom.append(doc);
						}
						return { dom };
					},
				};
			},
			{ hoverTime: 120 },
		);

	const save = async (source: string) => {
		status = "saving";
		const result = await saveSource(template, source);
		if (!result.ok) {
			status = "failed";
			message = result.failure.message;
			return;
		}
		lastSaved = source;
		status = view !== null && view.state.doc.toString() === source ? "saved" : "editing";
		message = null;
	};

	const queueSave = (source: string) => {
		status = "editing";
		clearTimeout(timer);
		timer = setTimeout(() => void save(source), 300);
	};

	const mount = (source: string, hovers: readonly TypeHover[]) => {
		view?.destroy();
		lastSaved = source;
		view = new EditorView({
			parent: host,
			state: EditorState.create({
				doc: source,
				extensions: [
					lineNumbers(),
					history(),
					drawSelection(),
					indentOnInput(),
					bracketMatching(),
					closeBrackets(),
					EditorView.lineWrapping,
					keymap.of([
						...closeBracketsKeymap,
						...defaultKeymap,
						...historyKeymap,
						...completionKeymap,
						indentWithTab,
					]),
					svelte(),
					autocompletion({ override: [completeComponents] }),
					syntaxHighlighting(highlight),
					svelteBlocks,
					theme,
					EditorState.readOnly.of(READ_ONLY),
					typeTooltips(hovers),
					EditorView.updateListener.of((update) => {
						if (update.docChanged) queueSave(update.state.doc.toString());
					}),
				],
			}),
		});
	};

	const load = async (name: string) => {
		status = "loading";
		const [result, hovers] = await Promise.all([
			loadSource(name),
			READ_ONLY ? loadTypeHovers(name) : null,
		]);
		if (name !== template) return;
		if (!result.ok) {
			status = "failed";
			message = result.failure.message;
			return;
		}
		mount(result.value.source, hovers?.ok === true ? hovers.value : []);
		status = "saved";
		message = null;
	};

	const reloadIfUntouched = async () => {
		if (view === null || status === "editing" || status === "saving") return;
		const result = await loadSource(template);
		if (!result.ok || result.value.source === lastSaved || view === null) return;
		lastSaved = result.value.source;
		view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: result.value.source } });
		clearTimeout(timer);
		status = "saved";
	};

	$effect(() => {
		void load(template);
	});

	$effect(() => {
		if (changed > 0) void reloadIfUntouched();
	});

	onDestroy(() => {
		clearTimeout(timer);
		view?.destroy();
	});

	const LABELS: Record<Status, string> = {
		loading: "Loading",
		saved: READ_ONLY ? "Read only" : "Saved",
		editing: "Editing",
		saving: "Saving",
		failed: "Not saved",
	};
</script>

<section class="editor" aria-label="Template source">
	<header>
		<span class="file">{template}</span>
		<span class="status" class:failed={status === "failed"} role="status">{LABELS[status]}</span>
	</header>
	{#if message !== null}
		<p class="message" role="alert">{message}</p>
	{/if}
	<div class="code" bind:this={host}></div>
</section>

<style>
	.editor {
		display: grid;
		grid-template-rows: auto auto 1fr;
		min-width: 0;
		min-height: 0;
		border-right: 1px solid var(--hairline);
		background: var(--surface);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		height: 40px;
		padding: 0 16px;
		border-bottom: 1px solid var(--hairline);
		font-size: 12px;
	}

	.file {
		overflow: hidden;
		font-family: var(--font-mono);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.status {
		flex-shrink: 0;
		color: var(--muted);
	}

	.status.failed {
		color: var(--error);
	}

	.message {
		margin: 0;
		padding: 8px 16px;
		border-bottom: 1px solid var(--hairline);
		color: var(--error);
		font-size: 12px;
	}

	.code {
		min-height: 0;
		overflow: hidden;
	}

	.code :global(.cm-editor) {
		height: 100%;
	}
</style>
