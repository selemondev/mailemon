import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { startPreviewServer } from "../../src/cli/dev/server.ts";
import type { PreviewServer } from "../../src/cli/dev/server.ts";

const work = await mkdtemp(join(import.meta.dir, ".work-"));
const dir = join(work, "emails");
const appDir = join(work, "app");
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
		appDir,
	});
});

afterAll(async () => {
	await server.close();
	await rm(work, { recursive: true, force: true });
});

describe("preview server API", () => {
	it("lists the templates", async () => {
		const response = await fetch(`${server.url}/api/settings`);
		expect(await response.json()).toMatchObject({
			dir,
			templates: ["broken.svelte", "sign-in.svelte"],
		});
	});

	it("renders a template with its plain text", async () => {
		const response = await fetch(
			`${server.url}/api/render?template=sign-in.svelte`,
		);
		expect(response.status).toBe(200);
		const body = await response.json();
		expect(body.html).toContain("Sign in to Lemonade");
		expect(body.html).toContain("prefers-color-scheme:dark");
		expect(body.text).toContain("482 913");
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
	it("saves edited source only for templates and only from the preview app", async () => {
		const url = `${server.url}/api/source?template=sign-in.svelte`;
		const original: { source: string } = await (await fetch(url)).json();
		const edited = original.source.replace(
			"Sign in to Lemonade",
			"Sign in to Lime",
		);
		expect((await fetch(url, { method: "PUT", body: edited })).status).toBe(
			403,
		);
		const saved = await fetch(url, {
			method: "PUT",
			headers: { "x-mailemon-editor": "1" },
			body: edited,
		});
		expect(saved.status).toBe(200);
		expect(await Bun.file(join(dir, "sign-in.svelte")).text()).toBe(edited);
		const outside = await fetch(
			`${server.url}/api/source?template=../package.json`,
			{
				method: "PUT",
				headers: { "x-mailemon-editor": "1" },
				body: "{}",
			},
		);
		expect(outside.status).toBe(404);
	});
});
