import { afterAll, describe, expect, it } from "bun:test";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { exportTemplates } from "../../src/cli/export.ts";

const out = await mkdtemp(join(tmpdir(), "mailemon-export-"));

afterAll(async () => {
	await rm(out, { recursive: true, force: true });
});

describe("exportTemplates", () => {
	it("renders every template with its preview props, skips underscore folders and inlines component CSS", async () => {
		const exported = await exportTemplates({
			dir: join(import.meta.dir, "../fixtures/emails"),
			out,
			extension: "html",
			plainText: true,
			minify: false,
			colorScheme: "designed",
		});
		expect(exported.map((template) => template.template)).toEqual([
			"receipts/order.svelte",
			"welcome.svelte",
		]);
		const files = (await readdir(out, { recursive: true })).toSorted();
		expect(files).toEqual([
			"receipts",
			"receipts/order.html",
			"receipts/order.txt",
			"welcome.html",
			"welcome.txt",
		]);
		const welcome = await readFile(join(out, "welcome.html"), "utf8");
		expect(welcome).toContain('<h1 style="font-size: 20px;">mailemon</h1>');
		expect(welcome).toContain('<p style="color: #222;">Welcome, Ada</p>');
		expect(await readFile(join(out, "welcome.txt"), "utf8")).toBe(
			"mailemon\n\nWelcome, Ada",
		);
		expect(await readFile(join(out, "receipts/order.html"), "utf8")).toContain(
			'<p style="font-weight: 700;">Total $9.00</p>',
		);
	});
});
