import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { $ } from "bun";
import { check } from "mailemon/check";

const COLOR_SCHEMES = ["designed", "light-only", "auto"] as const;
const SIZE_LIMIT = 51_200;

interface Row {
	template: string;
	colorScheme: string;
	errors: number;
	warnings: number;
	bytes: number;
}

const out = await mkdtemp(join(tmpdir(), "mailemon-templates-"));
const rows: Row[] = [];
const messages = new Set<string>();

try {
	for (const colorScheme of COLOR_SCHEMES) {
		const dir = join(out, colorScheme);
		await $`mailemon export --dir emails --out ${dir} --color-scheme ${colorScheme} --minify`.quiet();
		const files = (await readdir(dir))
			.filter((file) => file.endsWith(".html"))
			.toSorted();
		for (const file of files) {
			const html = await readFile(join(dir, file), "utf8");
			const diagnostics = check(html);
			for (const diagnostic of diagnostics) {
				messages.add(
					`${diagnostic.severity}  ${file}  ${diagnostic.rule}  ${diagnostic.message}`,
				);
			}
			rows.push({
				template: file.replace(/\.html$/, ""),
				colorScheme,
				errors: diagnostics.filter(
					(diagnostic) => diagnostic.severity === "error",
				).length,
				warnings: diagnostics.filter(
					(diagnostic) => diagnostic.severity === "warning",
				).length,
				bytes: new TextEncoder().encode(html).length,
			});
		}
	}
} finally {
	await rm(out, { recursive: true, force: true });
}

console.table(rows);
for (const message of messages) console.log(message);

const failures = rows.filter((row) => row.errors > 0 || row.bytes > SIZE_LIMIT);
if (failures.length > 0) {
	console.error(
		`${failures.length} exports have check errors or exceed ${SIZE_LIMIT.toLocaleString("en")} bytes.`,
	);
	process.exitCode = 1;
}
