import { describe, expect, it } from "bun:test";
import { mkdtempDisposableSync, writeFileSync } from "node:fs";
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
	it("warns only for selectors Svelte drops, including those in shared components", async () => {
		using folder = mkdtempDisposableSync(join(import.meta.dir, ".emails-"));
		writeFileSync(
			join(folder.path, "_Notice.svelte"),
			`<script>import Text from "../../../src/svelte/Text.svelte";</script>
<Text class="notice">Shared notice</Text>
<style>.notice { color: red; }</style>`,
		);
		writeFileSync(
			join(folder.path, "first.svelte"),
			`<script>
	import Notice from "./_Notice.svelte";
	import Text from "../../../src/svelte/Text.svelte";
</script>
<svelte:head><title>First</title></svelte:head>
<Notice />
<Text class="bad">Unknown token below.</Text>
<style>.bad { color: var(--does-not-exist); }</style>`,
		);
		writeFileSync(
			join(folder.path, "second.svelte"),
			`<script>import Text from "../../../src/svelte/Text.svelte";</script>
<svelte:head><title>Second</title></svelte:head>
<Text class="global">Global</Text>
<p class="local">Local</p>
<style>:global(.global), .local { font-weight: bold; }</style>`,
		);

		const { code, output } = await runCheck(folder.path);
		expect(code).toBe(0);
		expect(output).toContain("warning  css-unused-selector  first.svelte:8");
		expect(output).toContain('".bad"');
		expect(output).toContain("_Notice.svelte:3");
		expect(output).toContain('".notice"');
		expect(output).toContain(":global(.bad)");
		expect(output.match(/css-unused-selector/g)).toHaveLength(2);
	});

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
