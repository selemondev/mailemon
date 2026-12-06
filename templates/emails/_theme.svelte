<svelte:options css="injected" />

<style>
	:global(:root) {
		--mailemon-background: #f1f1f3;
		--mailemon-surface: #fafafb;
		--mailemon-ink: #232327;
		--mailemon-muted: #66666d;
		--mailemon-accent: #232327;
		--mailemon-accent-ink: #fffffe;
		--mailemon-border: #e4e4e8;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-background: #0e0e10;
			--mailemon-surface: #18181b;
			--mailemon-ink: #ededef;
			--mailemon-muted: #9d9ea5;
			--mailemon-accent: #ededef;
			--mailemon-accent-ink: #1a1a1d;
			--mailemon-border: #2a2a2e;
		}
	}

	:global(body) {
		margin: 0;
		background-color: var(--mailemon-background);
	}

	:global(table.card) {
		border: 1px solid var(--mailemon-border);
		border-radius: 16px;
	}

	:global(table.container.bare) {
		background-color: var(--mailemon-background);
	}

	:global(table.panel) {
		background-color: var(--mailemon-background);
		border-radius: 10px;
	}

	:global(h1.heading.title) {
		margin: 0 0 6px;
		font-size: 28px;
		line-height: 34px;
		font-weight: 600;
		letter-spacing: -0.5px;
	}

	:global(h2.heading.subtitle) {
		margin: 0 0 8px;
		font-size: 15px;
		line-height: 24px;
		font-weight: 600;
	}

	:global(p.text.mark) {
		display: inline-block;
		width: 28px;
		height: 28px;
		margin: 0;
		border-radius: 8px;
		background-color: var(--mailemon-ink);
		color: var(--mailemon-surface);
		font-size: 15px;
		line-height: 28px;
		font-weight: 600;
		text-align: center;
	}

	:global(p.text.figure) {
		margin: 0 0 4px;
		font-size: 32px;
		line-height: 40px;
		font-weight: 600;
		letter-spacing: -0.5px;
	}

	:global(p.text.code) {
		margin: 0;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
		font-size: 32px;
		line-height: 40px;
		font-weight: 600;
		letter-spacing: 8px;
		padding-left: 8px;
		text-align: center;
	}

	:global(p.text) {
		font-size: 16px;
		line-height: 26px;
	}

	:global(p.text.meta) {
		margin: 0 0 32px;
		color: var(--mailemon-muted);
		font-size: 14px;
		line-height: 20px;
	}

	:global(p.text.lede) {
		margin: 0 0 16px;
		font-weight: 600;
	}

	:global(table.quote td) {
		border-left: 3px solid var(--mailemon-border);
	}

	:global(p.text.quiet) {
		color: var(--mailemon-muted);
		font-style: italic;
	}

	:global(p.text.small) {
		font-size: 14px;
		line-height: 20px;
	}

	:global(p.text.fine) {
		margin: 0 0 8px;
		font-size: 12px;
		line-height: 20px;
	}

	:global(p.text.muted) {
		color: var(--mailemon-muted);
	}

	:global(p.text.strong) {
		font-weight: 600;
	}

	:global(p.text.flush) {
		margin: 0;
	}

	:global(a.link) {
		color: var(--mailemon-ink);
		text-decoration-color: var(--mailemon-border);
	}

	:global(a.link.quiet) {
		color: var(--mailemon-muted);
	}

	:global(a.link.address) {
		word-break: break-all;
	}
</style>
