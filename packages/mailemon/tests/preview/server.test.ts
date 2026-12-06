import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { Mailer, TestMessage } from "../../src/cli/dev/send.ts";
import { createMailer, transportFromEnv } from "../../src/cli/dev/send.ts";
import { startPreviewServer } from "../../src/cli/dev/server.ts";
import type { PreviewServer } from "../../src/cli/dev/server.ts";

const work = await mkdtemp(join(import.meta.dir, ".work-"));
const dir = join(work, "emails");
const appDir = join(work, "app");
const sent: TestMessage[] = [];
const mailer: Mailer = {
	kind: "smtp",
	send: async (message) => {
		sent.push(message);
		return { transport: "smtp", to: message.to, previewUrl: null };
	},
};
let server: PreviewServer;

beforeAll(async () => {
	await cp(join(import.meta.dir, "fixtures/emails"), dir, { recursive: true });
	await writeFile(
		join(dir, "broken.svelte"),
		'<script lang="ts">throw new Error("Order total is missing");</script>\n<p>Never</p>\n',
	);
	await mkdir(appDir);
	await writeFile(join(appDir, "index.html"), "<title>preview app</title>");
	server = await startPreviewServer({
		dir,
		port: 0,
		colorScheme: "designed",
		mailer,
		appDir,
	});
});

afterAll(async () => {
	await server.close();
	await rm(work, { recursive: true, force: true });
});

describe("preview server API", () => {
	it("lists the templates and the mail transport", async () => {
		const response = await fetch(`${server.url}/api/settings`);
		expect(await response.json()).toEqual({
			dir,
			templates: ["broken.svelte", "sign-in.svelte"],
			mail: "smtp",
		});
	});

	it("renders a template with its plain text and diagnostics", async () => {
		const response = await fetch(
			`${server.url}/api/render?template=sign-in.svelte`,
		);
		expect(response.status).toBe(200);
		const body = await response.json();
		expect(body.html).toContain("Sign in to Lemonade");
		expect(body.html).toContain("prefers-color-scheme:dark");
		expect(body.text).toContain("482 913");
		expect(body.diagnostics.length).toBeGreaterThan(0);
		expect(body.diagnostics[0]).toHaveProperty("affects");
	});

	it("returns the error and stack of a template that throws", async () => {
		const response = await fetch(
			`${server.url}/api/render?template=broken.svelte`,
		);
		expect(response.status).toBe(500);
		const body = await response.json();
		expect(body.error.message).toBe("Order total is missing");
		expect(body.error.stack).toContain("broken.svelte");
	});

	it("only renders discovered templates", async () => {
		const outside = await fetch(
			`${server.url}/api/render?template=${encodeURIComponent("../app/index.html")}`,
		);
		expect(outside.status).toBe(404);
		const missing = await fetch(`${server.url}/api/render`);
		expect(missing.status).toBe(400);
	});

	it("sends the rendered template through the mailer", async () => {
		const response = await fetch(`${server.url}/api/send`, {
			method: "POST",
			body: new URLSearchParams({
				template: "sign-in.svelte",
				to: "ada@example.com",
			}),
		});
		expect(await response.json()).toEqual({
			transport: "smtp",
			to: "ada@example.com",
			previewUrl: null,
		});
		expect(sent.at(-1)?.html).toContain("Sign in to Lemonade");
		const invalid = await fetch(`${server.url}/api/send`, {
			method: "POST",
			body: new URLSearchParams({ to: "ada@example.com" }),
		});
		expect(invalid.status).toBe(400);
	});

	it("sends a change event when a template file changes", async () => {
		const response = await fetch(`${server.url}/api/events`);
		const reader = response.body?.getReader();
		if (reader === undefined) throw new Error("No event stream.");
		await Bun.sleep(100);
		await writeFile(join(dir, "broken.svelte"), "<p>Fixed</p>\n");
		const decoder = new TextDecoder();
		let text = "";
		while (!text.includes("event: change")) {
			const chunk = await reader.read();
			if (chunk.done) break;
			text += decoder.decode(chunk.value);
		}
		await reader.cancel();
		expect(text).toContain('"files":["broken.svelte"]');
		const fixed = await fetch(
			`${server.url}/api/render?template=broken.svelte`,
		);
		expect(fixed.status).toBe(200);
	});

	it("serves the preview app for page routes", async () => {
		const response = await fetch(`${server.url}/`);
		expect(await response.text()).toBe("<title>preview app</title>");
	});
});

describe("test mail settings", () => {
	it("uses Ethereal unless MAILEMON_SMTP_URL is set, and needs a sender with SMTP", () => {
		expect(transportFromEnv({})).toEqual({ kind: "ethereal" });
		expect(() =>
			transportFromEnv({ MAILEMON_SMTP_URL: "smtp://localhost:2525" }),
		).toThrow("MAILEMON_SMTP_FROM");
		expect(
			transportFromEnv({
				MAILEMON_SMTP_URL: "smtp://localhost:2525",
				MAILEMON_SMTP_FROM: "ada@example.com",
			}),
		).toEqual({
			kind: "smtp",
			url: "smtp://localhost:2525",
			from: "ada@example.com",
		});
	});

	it("rejects a missing SMTP recipient and an invalid address", async () => {
		const smtp = createMailer({
			kind: "smtp",
			url: "smtp://localhost:2525",
			from: "ada@example.com",
		});
		const message = { template: "a.svelte", html: "<p>Hi</p>", text: null };
		expect(smtp.send({ ...message, to: "" })).rejects.toThrow(
			"Enter the address",
		);
		expect(smtp.send({ ...message, to: "not-mail" })).rejects.toThrow(
			"not an email address",
		);
	});
});
