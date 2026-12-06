import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export interface Manifest {
	name?: string;
	version?: string;
	private?: boolean;
	files?: string[];
	scripts?: Record<string, string>;
	repository?: { type?: string; url?: string; directory?: string };
	workspaces?: string[];
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
	peerDependenciesMeta?: Record<string, { optional?: boolean }>;
}

export interface WorkspacePackage {
	dir: string;
	manifest: Manifest;
}

export const REPO_ROOT = resolve(import.meta.dirname, "../..");

export const workspacePackages = (root = REPO_ROOT): WorkspacePackage[] => {
	const dirs = new Set<string>(["."]);
	// SAFETY: bun install rejects a workspace whose package.json is not a manifest object.
	const rootManifest = JSON.parse(
		readFileSync(join(root, "package.json"), "utf8"),
	) as Manifest;
	for (const pattern of rootManifest.workspaces ?? []) {
		const glob = new Bun.Glob(`${pattern}/package.json`);
		for (const file of glob.scanSync({ cwd: root, onlyFiles: true })) {
			if (!file.includes("node_modules")) dirs.add(dirname(file));
		}
	}
	return [...dirs].sort().map((dir) => ({
		dir,
		// SAFETY: bun install rejects a workspace whose package.json is not a manifest object.
		manifest: JSON.parse(
			readFileSync(join(root, dir, "package.json"), "utf8"),
		) as Manifest,
	}));
};

export const isMailemonPackage = ({ manifest }: WorkspacePackage): boolean =>
	manifest.name === "mailemon" ||
	(manifest.name?.startsWith("@mailemon/") ?? false);

export const publishablePackages = (root = REPO_ROOT): WorkspacePackage[] =>
	workspacePackages(root).filter(
		(pkg) => isMailemonPackage(pkg) && pkg.manifest.private !== true,
	);
