<script lang="ts">
	import { untrack } from "svelte";

	import { applyView } from "../lib/views";
	import type { ViewId } from "../lib/views";

	let {
		html,
		view,
		width: requested,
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

	const width = $derived(requested === 0 ? Math.max(320, Math.floor(available)) : requested);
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
		gap: 16px;
		min-width: 0;
		padding: 24px 24px 48px;
	}

	.measure {
		align-self: stretch;
		height: 0;
	}


	.stage {
		position: relative;
		overflow: hidden;
		border-radius: 14px;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.05),
			0 2px 4px rgb(0 0 0 / 0.04),
			0 24px 56px -20px rgb(0 0 0 / 0.22);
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


	:global([data-theme="dark"]) .stage {
		box-shadow:
			0 0 0 1px rgb(255 255 255 / 0.06),
			0 24px 56px -20px rgb(0 0 0 / 0.7);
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
