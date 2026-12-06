<script lang="ts">
	import { untrack } from "svelte";

	import { applyView } from "../lib/views";
	import type { ViewId } from "../lib/views";

	let {
		html,
		view,
		width,
		title,
		onnote,
	}: {
		html: string;
		view: ViewId;
		width: number;
		title: string;
		onnote: (note: string | null) => void;
	} = $props();

	const MIN_HEIGHT = 480;
	const LIGHT_CANVAS = "#ffffff";

	const frames: HTMLIFrameElement[] = [];
	let active = $state(0);
	let ready = $state(false);
	let heights = $state([MIN_HEIGHT, MIN_HEIGHT]);
	let canvases = $state([LIGHT_CANVAS, LIGHT_CANVAS]);
	let available = $state(0);
	let pending = 0;
	let observer: ResizeObserver | null = null;

	const scale = $derived(available === 0 ? 1 : Math.min(1, available / width));
	const height = $derived(heights[active] ?? MIN_HEIGHT);

	const measure = (index: number, doc: Document) => {
		heights[index] = Math.max(
			MIN_HEIGHT,
			Math.ceil(doc.documentElement.getBoundingClientRect().height),
		);
	};

	const load = (source: string, id: ViewId) => {
		const index = ready ? 1 - active : 0;
		const frame = frames[index];
		if (frame === undefined) return;
		const token = ++pending;
		frame.onload = () => {
			const doc = frame.contentDocument;
			if (token !== pending || doc === null) return;
			const applied = applyView(doc, id);
			onnote(applied.note);
			canvases[index] = applied.canvas;
			measure(index, doc);
			active = index;
			ready = true;
			observer?.disconnect();
			observer = new ResizeObserver(() => measure(index, doc));
			observer.observe(doc.documentElement);
		};
		frame.srcdoc = source;
	};

	$effect(() => {
		const source = html;
		const id = view;
		untrack(() => load(source, id));
	});

	$effect(() => () => observer?.disconnect());
</script>

<div class="desk" data-view={view}>
	<div class="measure" bind:clientWidth={available}></div>
	<div class="ruler" style:width="{width * scale}px" aria-hidden="true">
		<span class="mono">{width} px{scale < 1 ? ` at ${Math.round(scale * 100)}%` : ""}</span>
	</div>
	<div
		class="stage"
		class:ready
		style:width="{width * scale}px"
		style:height="{height * scale}px"
	>
		{#each [0, 1] as index (index)}
			<iframe
				bind:this={frames[index]}
				title={index === active ? title : "Next render"}
				class:hidden={index !== active}
				aria-hidden={index !== active}
				inert={index !== active}
				sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
				style:width="{width}px"
				style:height="{heights[index]}px"
				style:transform="scale({scale})"
				style:background-color={canvases[index]}
				style:color-scheme={canvases[index] === LIGHT_CANVAS ? "light" : "dark"}
			></iframe>
		{/each}
	</div>
</div>

<style>
	.desk {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		min-width: 0;
		padding: 20px 24px 32px;
		border-radius: 12px;
		background: var(--desk);
	}

	.measure {
		align-self: stretch;
		height: 0;
	}

	.ruler {
		display: flex;
		justify-content: center;
		position: relative;
		max-width: 100%;
		color: var(--muted);
	}

	.ruler::before {
		content: "";
		position: absolute;
		inset: 7px 0 auto;
		height: 1px;
		background: var(--hairline-strong);
	}

	.ruler::after {
		content: "";
		position: absolute;
		inset: 3px 0 auto;
		height: 9px;
		border-inline: 1px solid var(--hairline-strong);
	}

	.ruler span {
		position: relative;
		z-index: 1;
		padding: 0 8px;
		background: var(--desk);
	}

	.stage {
		position: relative;
		overflow: hidden;
		border-radius: 8px;
		box-shadow: var(--shadow-frame);
		opacity: 0;
		transition: opacity 200ms var(--ease);
	}

	.stage.ready {
		opacity: 1;
	}

	iframe {
		position: absolute;
		top: 0;
		left: 0;
		border: 0;
		background: transparent;
		transform-origin: 0 0;
	}

	iframe.hidden {
		visibility: hidden;
		pointer-events: none;
	}

	@media (max-width: 640px) {
		.desk {
			padding: 16px 12px 24px;
		}
	}
</style>
