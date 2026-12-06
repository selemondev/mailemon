import { spawnSync } from "node:child_process";
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

interface OxlintSpan {
	line: number;
	column: number;
}

interface OxlintDiagnostic {
	message: string;
	code: string;
	severity: "error" | "warning" | "advice";
	filename: string;
	labels: readonly { span: OxlintSpan }[];
}

interface OxlintReport {
	diagnostics: readonly OxlintDiagnostic[];
}

interface Blocked {
	file: string;
	line: number;
	column: number;
	rule: string;
	message: string;
}

type GateMode = { kind: "staged" } | { kind: "range"; base: string };

const LINTED_FILE = /\.(?:[cm]?[jt]sx?)$/;
const HUNK_HEADER = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

const run = (
	command: string,
	args: readonly string[],
	cwd?: string,
): { status: number | null; stdout: string; stderr: string } => {
	const result = spawnSync(command, args, {
		cwd,
		encoding: "utf8",
		maxBuffer: 256 * 1024 * 1024,
	});
	if (result.error) throw result.error;
	return result;
};

const git = (args: readonly string[], cwd?: string): string => {
	const result = run("git", args, cwd);
	if (result.status !== 0) {
		throw new Error(`git ${args.join(" ")} failed: ${result.stderr.trim()}`);
	}
	return result.stdout;
};

const diffArgs = (mode: GateMode): readonly string[] => [
	"diff",
	"--no-color",
	"--no-ext-diff",
	"--no-prefix",
	"-M",
	...(mode.kind === "staged" ? ["--cached"] : [`${mode.base}...HEAD`]),
];

const changedFiles = (mode: GateMode): string[] =>
	git([...diffArgs(mode), "--name-only", "--diff-filter=ACMR"])
		.split("\n")
		.filter((file) => LINTED_FILE.test(file));

const changedLines = (mode: GateMode, files: readonly string[]) => {
	const lines = new Map<string, Set<number>>();
	const diff = git([...diffArgs(mode), "-U0", "--", ...files]);
	let current: Set<number> | null = null;
	for (const row of diff.split("\n")) {
		if (row.startsWith("+++ ")) {
			const path = row.slice(4);
			current = path === "/dev/null" ? null : new Set<number>();
			if (current) lines.set(path, current);
			continue;
		}
		const hunk = HUNK_HEADER.exec(row);
		if (!hunk || !current) continue;
		const start = Number(hunk[1]);
		const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
		for (let line = start; line < start + count; line += 1) current.add(line);
	}
	return lines;
};

const PLUGIN_FOLDERS = ["tools/oxlint/anti-slop/"];

const isPluginSource = (file: string): boolean =>
	PLUGIN_FOLDERS.some((folder) => file.startsWith(folder));

const stagedTree = (root: string, files: readonly string[]): string => {
	const tree = mkdtempSync(join(tmpdir(), "anti-slop-gate-"));
	git(["checkout-index", `--prefix=${tree}/`, "--", ...files], root);
	copyFileSync(join(root, "oxlint.config.ts"), join(tree, "oxlint.config.ts"));
	mkdirSync(join(tree, "tools", "oxlint"), { recursive: true });
	for (const folder of PLUGIN_FOLDERS) {
		symlinkSync(join(root, folder), join(tree, folder.slice(0, -1)));
	}
	symlinkSync(join(root, "node_modules"), join(tree, "node_modules"));
	return tree;
};

const lint = (cwd: string, files: readonly string[]): OxlintReport => {
	const result = run(
		join(import.meta.dir, "..", "..", "node_modules", ".bin", "oxlint"),
		["-f", "json", ...files],
		cwd,
	);
	const start = result.stdout.indexOf("{");
	if (start === -1) {
		if (
			result.status === 0 &&
			`${result.stdout}${result.stderr}`.includes("No files found")
		) {
			return { diagnostics: [] };
		}
		throw new Error(
			`oxlint printed no report (exit ${result.status}): ${result.stderr.trim()}`,
		);
	}
	// SAFETY: `oxlint -f json` prints one report object with a `diagnostics` array.
	return JSON.parse(result.stdout.slice(start)) as OxlintReport;
};

const blockedFindings = (
	report: OxlintReport,
	lines: ReadonlyMap<string, ReadonlySet<number>>,
): Blocked[] => {
	const blocked = new Map<string, Blocked>();
	for (const diagnostic of report.diagnostics) {
		if (!diagnostic.code.startsWith("anti-slop(")) continue;
		const changed = lines.get(diagnostic.filename);
		for (const { span } of diagnostic.labels) {
			if (!changed?.has(span.line)) continue;
			blocked.set(
				`${diagnostic.filename}:${span.line}:${span.column}:${diagnostic.code}`,
				{
					file: diagnostic.filename,
					line: span.line,
					column: span.column,
					rule: diagnostic.code,
					message: diagnostic.message,
				},
			);
		}
	}
	return [...blocked.values()];
};

const parseMode = (args: readonly string[]): GateMode | null => {
	if (args[0] === "--staged" && args.length === 1) return { kind: "staged" };
	if (args[0] === "--base" && args[1] && args.length === 2) {
		return { kind: "range", base: args[1] };
	}
	return null;
};

const mode = parseMode(process.argv.slice(2));
if (!mode) {
	console.error(
		"Usage: bun tools/oxlint/anti-slop-gate.ts --staged | --base <commit>",
	);
	process.exit(2);
}

const root = git(["rev-parse", "--show-toplevel"]).trim();
const files = changedFiles(mode);
if (files.length === 0) process.exit(0);

const lines = changedLines(mode, files);
const diagnostics: OxlintDiagnostic[] = [];
if (mode.kind === "range") {
	diagnostics.push(...lint(root, files).diagnostics);
} else {
	const pluginFiles = files.filter(isPluginSource);
	const otherFiles = files.filter((file) => !isPluginSource(file));
	if (pluginFiles.length > 0) {
		diagnostics.push(...lint(root, pluginFiles).diagnostics);
	}
	if (otherFiles.length > 0) {
		const tree = stagedTree(root, otherFiles);
		try {
			diagnostics.push(...lint(tree, otherFiles).diagnostics);
		} finally {
			rmSync(tree, { recursive: true, force: true });
		}
	}
}

const blocked = blockedFindings({ diagnostics }, lines);
for (const finding of blocked) {
	console.error(
		`${finding.file}:${finding.line}:${finding.column} ${finding.rule}\n  ${finding.message}`,
	);
}
if (blocked.length > 0) {
	console.error(
		`\n${blocked.length} anti-slop finding(s) on added or changed lines. Fix them before committing.`,
	);
	process.exit(1);
}
