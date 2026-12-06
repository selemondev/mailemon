<script lang="ts">
	import { ExternalLink, X } from "@lucide/svelte";

	import { sendTest } from "../lib/api";
	import type { SentTest } from "../lib/api";

	let {
		open,
		template,
		mail,
		onclose,
	}: {
		open: boolean;
		template: string;
		mail: "ethereal" | "smtp";
		onclose: () => void;
	} = $props();

	type SendState =
		| { status: "idle" }
		| { status: "sending" }
		| { status: "sent"; result: SentTest }
		| { status: "failed"; message: string };

	const STORED_ADDRESS = "mailemon-send-to";

	let dialog: HTMLDialogElement;
	let to = $state(localStorage.getItem(STORED_ADDRESS) ?? "");
	let progress = $state<SendState>({ status: "idle" });

	$effect(() => {
		if (open && !dialog.open) {
			progress = { status: "idle" };
			dialog.showModal();
		}
		if (!open && dialog.open) dialog.close();
	});

	const submit = async (event: SubmitEvent) => {
		event.preventDefault();
		progress = { status: "sending" };
		localStorage.setItem(STORED_ADDRESS, to.trim());
		const result = await sendTest({ template, to: to.trim() });
		progress = result.ok
			? { status: "sent", result: result.value }
			: { status: "failed", message: result.failure.message };
	};
</script>

<dialog bind:this={dialog} onclose={onclose} aria-labelledby="send-title" aria-describedby="send-lede">
	<form onsubmit={submit}>
		<header>
			<h2 id="send-title">Send a test email</h2>
			<button class="button quiet icon" type="button" aria-label="Close" onclick={onclose}>
				<X size={16} strokeWidth={1.5} aria-hidden="true" />
			</button>
		</header>
		<p id="send-lede" class="lede">
			{#if mail === "ethereal"}
				Ethereal catches <span class="mono template">{template}</span> and shows it on ethereal.email.
				Nothing reaches a real inbox.
			{:else}
				The SMTP server in MAILEMON_SMTP_URL delivers
				<span class="mono template">{template}</span>.
			{/if}
		</p>
		<div class="field">
			<label for="send-to">To</label>
			<input
				id="send-to"
				type="email"
				autocomplete="email"
				spellcheck="false"
				placeholder={mail === "ethereal" ? "Any address" : "name@example.com"}
				required={mail === "smtp"}
				aria-invalid={progress.status === "failed"}
				aria-describedby="send-hint"
				bind:value={to}
			/>
			<p id="send-hint" class="hint">
				{mail === "ethereal"
					? "Optional. Without an address, Ethereal delivers to its own test inbox."
					: "The address that gets the email."}
			</p>
		</div>
		<div class="status" role="status" aria-live="polite">
			{#if progress.status === "sent"}
				<p class="sent">
					Sent to {progress.result.to}.
					{#if progress.result.previewUrl !== null}
						<a href={progress.result.previewUrl} target="_blank" rel="noreferrer">
							Open in Ethereal
							<ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" />
						</a>
					{/if}
				</p>
			{:else if progress.status === "failed"}
				<p class="failed" role="alert">{progress.message}</p>
			{/if}
		</div>
		<footer>
			<button class="button" type="button" onclick={onclose}>
				{progress.status === "sent" ? "Done" : "Cancel"}
			</button>
			<button class="button primary" type="submit" disabled={progress.status === "sending"}>
				{progress.status === "sending" ? "Sending" : progress.status === "sent" ? "Send again" : "Send test"}
			</button>
		</footer>
	</form>
</dialog>

<style>
	dialog {
		width: min(440px, calc(100vw - 32px));
		padding: 0;
		border: 1px solid var(--hairline);
		border-radius: 16px;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-float);
	}

	dialog[open] {
		animation: enter 220ms var(--ease);
	}

	dialog::backdrop {
		background: rgb(0 0 0 / 0.32);
	}

	@keyframes enter {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	form {
		display: grid;
		gap: 16px;
		padding: 20px;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: -4px -8px -4px 0;
	}

	h2 {
		margin: 0;
		font-size: 16px;
		line-height: 24px;
		font-weight: 500;
	}

	.lede,
	.hint {
		margin: 0;
		color: var(--ink-2);
	}

	.hint {
		font-size: 13px;
	}

	.field {
		display: grid;
		gap: 6px;
	}

	label {
		font-weight: 500;
	}

	input {
		height: 36px;
		padding: 0 12px;
		border: 1px solid var(--hairline-strong);
		border-radius: 8px;
		background: var(--page);
		transition: border-color var(--fast) var(--ease);
	}

	input:focus-visible {
		outline-offset: 0;
	}

	input[aria-invalid="true"] {
		border-color: var(--error);
	}

	.template {
		color: var(--ink);
		font-size: 13px;
	}

	.status:empty {
		display: none;
	}

	.status p {
		margin: 0;
	}

	.sent a {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		color: var(--accent);
		font-weight: 500;
		text-underline-offset: 2px;
	}

	.failed {
		padding: 8px 12px;
		border-radius: 8px;
		background: var(--error-soft);
		color: var(--error);
	}

	footer {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
</style>
