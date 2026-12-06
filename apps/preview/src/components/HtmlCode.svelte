<script lang="ts">
	import { html } from "@codemirror/lang-html";
	import { syntaxHighlighting } from "@codemirror/language";
	import { EditorState } from "@codemirror/state";
	import { EditorView, lineNumbers } from "@codemirror/view";
	import { onDestroy } from "svelte";

	import { highlight, theme } from "../lib/code-style.ts";

	let { code }: { code: string } = $props();

	let host: HTMLDivElement;
	let view: EditorView | null = null;

	$effect(() => {
		const doc = code;
		if (view === null) {
			view = new EditorView({
				parent: host,
				state: EditorState.create({
					doc,
					extensions: [
						lineNumbers(),
						html(),
						syntaxHighlighting(highlight),
						theme,
						EditorState.readOnly.of(true),
						EditorView.editable.of(false),
						EditorView.contentAttributes.of({ tabindex: "0", "aria-label": "HTML" }),
					],
				}),
			});
			return;
		}
		if (view.state.doc.toString() !== doc) {
			view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: doc } });
		}
	});

	onDestroy(() => view?.destroy());
</script>

<div class="html-code" bind:this={host}></div>

<style>
	.html-code {
		max-height: 72vh;
		overflow: auto;
	}

	.html-code :global(.cm-editor) {
		height: auto;
	}

	.html-code :global(.cm-scroller) {
		overflow: visible;
	}
</style>
