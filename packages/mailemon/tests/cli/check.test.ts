import { describe, expect, it } from "bun:test";
import { join } from "node:path";

import { findTemplates } from "../../src/cli/templates.ts";

const packageDir = join(import.meta.dir, "../..");

const runCheck = async (dir: string) => {
	const child = Bun.spawn(["bun", "src/cli/index.ts", "check", "--dir", dir], {
		cwd: packageDir,
		stdout: "pipe",
		stderr: "pipe",
	});
	const output = await new Response(child.stdout).text();
	return { code: await child.exited, output };
};

describe("findTemplates", () => {
	it("lists nested templates and skips files and folders that start with _", async () => {
		expect(
			await findTemplates(join(import.meta.dir, "../fixtures/emails")),
		).toEqual(["receipts/order.svelte", "welcome.svelte"]);
	});
});

describe("mailemon check", () => {
	it("exits with 1 when a template has an error diagnostic", async () => {
		const result = await runCheck("tests/fixtures/emails");
		expect(result.code).toBe(1);
		expect(result.output).toContain("error    document-title");
		expect(result.output).toContain("Checked 2 templates: 2 errors");
	});

	it("exits with 0 when every template is free of errors", async () => {
		const result = await runCheck("tests/preview/fixtures/emails");
		expect(result.code).toBe(0);
		expect(result.output).toContain("Checked 1 template: 0 errors");
	});
});
