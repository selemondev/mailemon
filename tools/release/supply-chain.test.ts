import { describe, expect, it } from "bun:test";

import {
	failing,
	isMalware,
	lockfilePackages,
	runtimeClosure,
} from "./audit-runtime.ts";
import { contentProblems, pathProblems } from "./check-pack.ts";
import {
	filesProblems,
	installScriptProblems,
	repositoryProblems,
} from "./check-package-manifests.ts";
import type { WorkspacePackage } from "./packages.ts";
import { releaseTarget } from "./release-target.ts";

const REPOSITORY = {
	type: "git",
	url: "git+https://github.com/selemondev/mailemon.git",
	directory: "packages/mailemon",
};

const mailemon: WorkspacePackage = {
	dir: "packages/mailemon",
	manifest: { name: "mailemon", version: "1.2.0", repository: REPOSITORY },
};

describe("pack file list", () => {
	it("passes build output, sources, readme and licence", () => {
		expect(
			pathProblems([
				"package.json",
				"README.md",
				"LICENSE",
				"dist/index.js",
				"dist/index.d.ts",
				"src/testing.ts",
				"src/contest/entry.ts",
			]),
		).toEqual([]);
	});

	it("names every file that must stay out of a tarball", () => {
		expect(
			pathProblems([
				"src/tests/helper.ts",
				"src/__fixtures__/invoice.json",
				"dist/fixtures/card.json",
				"src/money.test.ts",
				"dist/money.spec.js.map",
				"src/__snapshots__/money.ts.snap",
				".env",
				"src/.env.production",
				"certs/server.pem",
				"keys/apns.p8",
				"id_ed25519",
				".npmrc",
				"binding.gyp",
			]).map(({ file }) => file),
		).toEqual([
			"src/tests/helper.ts",
			"src/__fixtures__/invoice.json",
			"dist/fixtures/card.json",
			"src/money.test.ts",
			"dist/money.spec.js.map",
			"src/__snapshots__/money.ts.snap",
			".env",
			"src/.env.production",
			"certs/server.pem",
			"keys/apns.p8",
			"id_ed25519",
			".npmrc",
			"binding.gyp",
		]);
	});

	it("flags secrets inside shipped files", () => {
		const content = [
			"-----BEGIN RSA PRIVATE KEY-----",
			`const token = "npm_${"a".repeat(36)}";`,
			`const aws = "AKIA${"B".repeat(16)}";`,
			`const stripe = "sk_live_${"c".repeat(24)}";`,
		].join("\n");
		expect(
			contentProblems("dist/index.js", content).map(({ reason }) => reason),
		).toEqual([
			"contains a private key",
			"contains an npm token",
			"contains an AWS access key",
			"contains a Stripe live key",
		]);
	});

	it("leaves test-mode keys and key names alone", () => {
		expect(
			contentProblems(
				"dist/index.js",
				'const key = process.env.STRIPE_SECRET_KEY ?? "sk_test_123"; const kind = "PRIVATE KEY";',
			),
		).toEqual([]);
	});
});

describe("package manifests", () => {
	it("rejects every install-time lifecycle script", () => {
		expect(
			installScriptProblems({
				dir: "packages/ui",
				manifest: {
					name: "@mailemon/ui",
					scripts: {
						preinstall: "node a.js",
						install: "node b.js",
						postinstall: "node c.js",
						prepack: "bun run build",
					},
				},
			}),
		).toHaveLength(3);
	});

	it("allows build and pack scripts", () => {
		expect(
			installScriptProblems({
				dir: "packages/ui",
				manifest: {
					name: "@mailemon/ui",
					scripts: { prepack: "bun run build", build: "vite" },
				},
			}),
		).toEqual([]);
	});

	it("requires the repository url npm provenance checks", () => {
		expect(repositoryProblems(mailemon)).toEqual([]);
		expect(
			repositoryProblems({
				...mailemon,
				manifest: { name: "@mailemon/errors" },
			}),
		).toHaveLength(1);
		expect(
			repositoryProblems({
				...mailemon,
				manifest: {
					...mailemon.manifest,
					repository: { ...REPOSITORY, directory: "packages/ui" },
				},
			}),
		).toEqual([
			'"repository.directory" is "packages/ui"; expected "packages/mailemon"',
		]);
	});

	it("requires a files list on a published package", () => {
		expect(
			filesProblems({
				dir: "packages/errors",
				manifest: { name: "@mailemon/errors", files: ["dist"] },
			}),
		).toEqual([]);
		expect(
			filesProblems({
				dir: "packages/errors",
				manifest: { name: "@mailemon/errors" },
			}),
		).toEqual([
			'needs a "files" list so the tarball holds only the files named there',
		]);
	});
});

describe("release tags", () => {
	it("maps a package tag to its folder and the latest dist-tag", () => {
		expect(releaseTarget("mailemon@1.2.0", [mailemon])).toEqual({
			name: "mailemon",
			version: "1.2.0",
			dir: "packages/mailemon",
			distTag: "latest",
		});
	});

	it("publishes prereleases under next", () => {
		const beta = {
			...mailemon,
			manifest: { ...mailemon.manifest, version: "2.0.0-beta.1" },
		};
		expect(releaseTarget("mailemon@2.0.0-beta.1", [beta])).toMatchObject({
			distTag: "next",
		});
	});

	it("refuses tags that do not match a public package and its version", () => {
		expect(() => releaseTarget("v1.2.0", [mailemon])).toThrow(
			'"v1.2.0" is not a release tag; expected mailemon@<version> or @mailemon/<package>@<version>',
		);
		expect(() => releaseTarget("mailemon@1.3.0", [mailemon])).toThrow(
			"packages/mailemon/package.json has version 1.2.0; the tag says 1.3.0",
		);
		expect(() => releaseTarget("@mailemon/docs@1.2.0", [mailemon])).toThrow(
			"@mailemon/docs is not a public mailemon package in this repository",
		);
	});
});

describe("shipped dependency closure", () => {
	const lock = {
		workspaces: {
			"packages/senly": {
				name: "@mailemon/core",
				dependencies: { "@mailemon/errors": "workspace:*", zod: "^4.0.0" },
				peerDependencies: { pg: "^8.0.0", react: "^19.0.0" },
			},
			"packages/errors": {
				name: "@mailemon/errors",
				dependencies: { "better-call": "1.4.5" },
			},
			"packages/docs": {
				name: "@mailemon/docs",
				dependencies: { miniflare: "^4.0.0" },
			},
		},
		packages: {
			"@mailemon/core": ["@mailemon/core@workspace:packages/senly"],
			"@mailemon/errors": ["@mailemon/errors@workspace:packages/errors"],
			zod: ["zod@4.6.7", "", {}, "sha512-a"],
			"better-call": [
				"better-call@1.4.5",
				"",
				{ dependencies: { zod: "^3.0.0", "@scope/util": "1.0.0" } },
				"sha512-b",
			],
			"better-call/zod": ["zod@3.25.0", "", {}, "sha512-c"],
			"@scope/util": ["@scope/util@1.0.0", "", {}, "sha512-d"],
			react: ["react@19.3.1", "", {}, "sha512-e"],
			pg: ["pg@8.23.1", "", {}, "sha512-f"],
			miniflare: ["miniflare@4.0.0", "", {}, "sha512-g"],
		},
	} satisfies Parameters<typeof runtimeClosure>[0];

	it("follows workspace and nested dependencies and every peer, optional peers included", () => {
		expect(runtimeClosure(lock, ["@mailemon/core"])).toEqual([
			{ name: "@scope/util", version: "1.0.0" },
			{ name: "better-call", version: "1.4.5" },
			{ name: "pg", version: "8.23.1" },
			{ name: "react", version: "19.3.1" },
			{ name: "zod", version: "3.25.0" },
			{ name: "zod", version: "4.6.7" },
		]);
	});

	it("lists every registry package in the lockfile once, skipping workspaces", () => {
		expect(
			lockfilePackages(lock).map(({ name, version }) => `${name}@${version}`),
		).toEqual([
			"zod@4.6.7",
			"better-call@1.4.5",
			"zod@3.25.0",
			"@scope/util@1.0.0",
			"react@19.3.1",
			"pg@8.23.1",
			"miniflare@4.0.0",
		]);
	});

	it("treats only MAL- ids as malware", () => {
		expect(["MAL-2025-1", "GHSA-xxxx", "CVE-2024-1"].map(isMalware)).toEqual([
			true,
			false,
			false,
		]);
	});

	it("fails high, critical and unrated advisories", () => {
		const advisory = {
			source: "OSV" as const,
			id: "X",
			title: "t",
			pkg: "p@1",
		};
		expect(
			["LOW", "moderate", "MEDIUM", "high", "CRITICAL", "unknown"].map(
				(severity) => failing({ ...advisory, severity }),
			),
		).toEqual([false, false, false, true, true, true]);
	});
});
