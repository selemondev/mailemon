<svelte:options css="injected" />

<style>
	:global(:root) {
		--mailemon-background: #f3f3f1;
		--mailemon-surface: #fffffe;
		--mailemon-ink: #1d1d1b;
		--mailemon-muted: #5e5e59;
		--mailemon-accent: #2a4fc4;
		--mailemon-accent-ink: #fffffe;
		--mailemon-border: #e2e2dd;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--mailemon-background: #131312;
			--mailemon-surface: #1c1c1b;
			--mailemon-ink: #ececea;
			--mailemon-muted: #a4a49e;
			--mailemon-accent: #93abff;
			--mailemon-accent-ink: #111a3d;
			--mailemon-border: #31312e;
		}
	}

	:global(body) {
		margin: 0;
		background-color: var(--mailemon-background);
	}

	:global(table.card) {
		border: 1px solid var(--mailemon-border);
		border-radius: 12px;
	}

	:global(table.container.bare) {
		background-color: var(--mailemon-background);
	}

	:global(table.panel) {
		background-color: var(--mailemon-background);
		border-radius: 8px;
	}

	:global(h1.heading.title) {
		margin: 0 0 12px;
		font-size: 24px;
		line-height: 32px;
		font-weight: 600;
	}

	:global(h2.heading.subtitle) {
		margin: 0 0 8px;
		font-size: 16px;
		line-height: 24px;
		font-weight: 600;
	}

	:global(p.text.wordmark) {
		margin: 0;
		font-size: 20px;
		line-height: 28px;
		font-weight: 600;
	}

	:global(p.text.figure) {
		margin: 0 0 4px;
		font-size: 32px;
		line-height: 40px;
		font-weight: 600;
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

	:global(a.link.quiet) {
		color: var(--mailemon-muted);
	}

	:global(a.link.address) {
		word-break: break-all;
	}
</style>
