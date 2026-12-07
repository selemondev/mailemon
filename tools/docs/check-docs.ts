import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import {
	buildPackageDocs,
	DOCS_SOURCE_DIR,
	PACKAGE_DOCS_DIR,
	parseFrontmatter,
	REPO_ROOT,
} from "./sync-package-docs.ts";

const collectFiles = (dir: string, suffix: string): string[] => {
	if (!existsSync(dir)) return [];
	const results: string[] = [];
	for (const entry of readdirSync(dir).sort()) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) {
			results.push(...collectFiles(full, suffix));
		} else if (suffix === "" || entry.endsWith(suffix)) {
			results.push(full);
		}
	}
	return results;
};

const extractExports = (filePath: string): string[] => {
	const source = readFileSync(filePath, "utf8");
	const names = new Set<string>();
	const blockRe = /export\s+(?:type\s+)?\{([^}]+)\}/g;
	for (const match of source.matchAll(blockRe)) {
		const inner = match[1] ?? "";
		for (const part of inner.split(",")) {
			const cleaned = part.trim().replace(/^type\s+/, "");
			if (cleaned === "") continue;
			const asMatch = /\bas\s+([A-Za-z0-9_]+)$/.exec(cleaned);
			const name = asMatch?.[1] ?? cleaned;
			if (/^[A-Za-z0-9_]+$/.test(name)) names.add(name);
		}
	}
	const declRe =
		/export\s+(?:const|function|interface|type)\s+([A-Za-z0-9_]+)/g;
	for (const match of source.matchAll(declRe)) {
		if (match[1] !== undefined) names.add(match[1]);
	}
	return [...names].sort();
};

const checkFrontmatter = (): string[] => {
	const problems: string[] = [];
	for (const file of collectFiles(DOCS_SOURCE_DIR, ".mdx")) {
		const raw = readFileSync(file, "utf8");
		const { title, description } = parseFrontmatter(raw);
		const rel = relative(REPO_ROOT, file);
		if (title === "") problems.push(`${rel}: missing frontmatter title`);
		if (description === "") {
			problems.push(`${rel}: missing frontmatter description`);
		}
	}
	return problems;
};

const checkReferenceCoverage = (): string[] => {
	const refFiles = [
		...collectFiles(join(DOCS_SOURCE_DIR, "components"), ".mdx"),
		...collectFiles(join(DOCS_SOURCE_DIR, "reference"), ".mdx"),
	];
	const refCorpus = refFiles
		.map((file) => readFileSync(file, "utf8"))
		.join("\n");

	const entrypoints = [
		"packages/mailemon/src/index.ts",
		"packages/mailemon/src/vite/index.ts",
		"packages/mailemon/src/check/index.ts",
	];
	const problems: string[] = [];
	for (const entry of entrypoints) {
		const exports = extractExports(join(REPO_ROOT, entry));
		for (const symbol of exports) {
			if (!refCorpus.includes(symbol)) {
				problems.push(
					`Undocumented export "${symbol}" from ${entry} (missing from apps/docs/content/reference/)`,
				);
			}
		}
	}
	return problems;
};

const checkPackageDocsSync = (): string[] => {
	const expected = buildPackageDocs();
	const actualFiles = collectFiles(PACKAGE_DOCS_DIR, "");
	const actualMap = new Map<string, string>();
	for (const file of actualFiles) {
		const rel = relative(PACKAGE_DOCS_DIR, file).replaceAll("\\", "/");
		actualMap.set(rel, readFileSync(file, "utf8"));
	}

	const problems: string[] = [];
	for (const [rel, content] of expected) {
		const current = actualMap.get(rel);
		if (current === undefined) {
			problems.push(`packages/mailemon/docs/${rel} is missing`);
		} else if (current !== content) {
			problems.push(`packages/mailemon/docs/${rel} is out of date`);
		}
	}
	for (const rel of actualMap.keys()) {
		if (!expected.has(rel)) {
			problems.push(`packages/mailemon/docs/${rel} is stale`);
		}
	}
	return problems;
};

const main = (): void => {
	const problems = [
		...checkFrontmatter(),
		...checkReferenceCoverage(),
		...checkPackageDocsSync(),
	];
	if (problems.length === 0) {
		console.log("pass  docs frontmatter, reference coverage and package sync");
		return;
	}
	for (const problem of problems) {
		console.error(`FAIL  ${problem}`);
	}
	console.error(
		`\n${problems.length} documentation issues found. Run "bun run docs:sync" if package docs are out of date.`,
	);
	process.exit(1);
};

if (import.meta.main) main();
