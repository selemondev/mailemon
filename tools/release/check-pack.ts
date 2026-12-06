import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { publishablePackages, REPO_ROOT } from "./packages.ts";

export const FORBIDDEN_PATHS: [RegExp, string][] = [
	[
		/(^|\/)(tests?|__tests__|__mocks__|fixtures?|__fixtures__)\//,
		"test or fixture folder",
	],
	[/(^|\/)[^/]+\.(test|spec)\.[^/]+$/, "test file"],
	[/(^|\/)__snapshots__\/|\.snap$/, "test snapshot"],
	[/(^|\/)\.env(\.[^/]*)?$/, "environment file"],
	[/\.(pem|key|p8|p12|pfx|jks|keystore|asc|gpg)$/i, "key or certificate file"],
	[/(^|\/)id_(rsa|dsa|ecdsa|ed25519)(\.pub)?$/, "SSH key"],
	[/(^|\/)\.(npmrc|netrc|pypirc)$/, "registry credentials file"],
	[/(^|\/)(node_modules|\.turbo)\//, "build cache or installed dependency"],
	[
		/(^|\/)(tsconfig[^/]*\.json|vitest\.config\.[cm]?[jt]s|\.DS_Store)$/,
		"local config file",
	],
	[/^binding\.gyp$/, "native build file npm compiles at install time"],
];

export const SECRET_PATTERNS: [RegExp, string][] = [
	[/-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/, "a private key"],
	[/\bnpm_[A-Za-z0-9]{36}\b/, "an npm token"],
	[
		/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/,
		"a GitHub token",
	],
	[/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/, "an AWS access key"],
	[/\b(?:sk|rk)_live_[0-9A-Za-z]{20,}\b/, "a Stripe live key"],
	[/\bxox[abprs]-[0-9A-Za-z-]{10,}\b/, "a Slack token"],
	[/\bAIza[0-9A-Za-z_-]{35}\b/, "a Google API key"],
	[
		/\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}T3BlbkFJ[A-Za-z0-9_-]{20,}\b/,
		"an OpenAI key",
	],
];

export interface PackProblem {
	file: string;
	reason: string;
}

export const pathProblems = (files: string[]): PackProblem[] =>
	files.flatMap((file) =>
		FORBIDDEN_PATHS.flatMap(([pattern, reason]) =>
			pattern.test(file) ? [{ file, reason }] : [],
		),
	);

export const contentProblems = (file: string, content: string): PackProblem[] =>
	SECRET_PATTERNS.flatMap(([pattern, reason]) =>
		pattern.test(content) ? [{ file, reason: `contains ${reason}` }] : [],
	);

const MAX_SCANNED_BYTES = 8 * 1024 * 1024;

const scanTarball = (tarball: string) => {
	const extracted = mkdtempSync(join(tmpdir(), "mailemon-pack-check-"));
	try {
		execFileSync("tar", ["-xzf", tarball, "-C", extracted]);
		const files = execFileSync("tar", ["-tzf", tarball], {
			encoding: "utf8",
			maxBuffer: 64 * 1024 * 1024,
		})
			.split("\n")
			.filter((line) => line.startsWith("package/") && !line.endsWith("/"))
			.map((line) => line.slice("package/".length))
			.sort();
		const problems = pathProblems(files);
		for (const file of files) {
			const buffer = readFileSync(join(extracted, "package", file));
			if (buffer.length > MAX_SCANNED_BYTES || buffer.includes(0)) continue;
			problems.push(...contentProblems(file, buffer.toString("utf8")));
		}
		return { files, problems };
	} finally {
		rmSync(extracted, { recursive: true, force: true });
	}
};

const missingBuild = (dir: string, files: string[] = []): string[] =>
	files
		.filter((entry) => /(^|\/)dist$/.test(entry))
		.filter((entry) => !existsSync(join(REPO_ROOT, dir, entry)));

const argument = (name: string): string | undefined => {
	const index = process.argv.indexOf(name);
	return index === -1 ? undefined : process.argv[index + 1];
};

const packAll = (destination: string): string[] => {
	const missing = publishablePackages(REPO_ROOT).flatMap(({ dir, manifest }) =>
		missingBuild(dir, manifest.files).map(
			(entry) => `${manifest.name}: ${dir}/${entry}`,
		),
	);
	if (missing.length > 0) {
		console.error(
			`These "files" entries do not exist. Build the packages first:\n  ${missing.join("\n  ")}`,
		);
		process.exit(2);
	}
	for (const { dir } of publishablePackages(REPO_ROOT)) {
		execFileSync(
			"bun",
			[
				"pm",
				"pack",
				"--ignore-scripts",
				"--quiet",
				"--destination",
				destination,
			],
			{ cwd: join(REPO_ROOT, dir), stdio: ["ignore", "ignore", "inherit"] },
		);
	}
	return readdirSync(destination).filter((file) => file.endsWith(".tgz"));
};

const main = (): void => {
	const given = argument("--tarballs");
	const destination = given ?? mkdtempSync(join(tmpdir(), "mailemon-packs-"));
	try {
		const tarballs = given
			? readdirSync(given).filter((file) => file.endsWith(".tgz"))
			: packAll(destination);
		if (tarballs.length === 0) {
			console.error(`No tarballs in ${destination}.`);
			process.exit(2);
		}
		let failed = 0;
		for (const tarball of tarballs.sort()) {
			const { files, problems } = scanTarball(join(destination, tarball));
			console.log(
				`${problems.length === 0 ? "pass" : "FAIL"}  ${tarball} (${files.length} files)`,
			);
			if (process.argv.includes("--list")) {
				for (const file of files) console.log(`      ${file}`);
			}
			for (const { file, reason } of problems)
				console.log(`      ${file}: ${reason}`);
			if (problems.length > 0) failed += 1;
		}
		if (failed > 0) {
			console.error(
				`\n${failed} of ${tarballs.length} tarballs ship files that must stay private.`,
			);
			process.exit(1);
		}
	} finally {
		if (!given) rmSync(destination, { recursive: true, force: true });
	}
};

if (import.meta.main) main();
