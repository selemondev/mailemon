import { join } from "node:path";

import { publishablePackages, REPO_ROOT } from "./packages.ts";

interface DependencyFields {
	dependencies?: Record<string, string>;
	optionalDependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

interface Lockfile {
	workspaces: Record<string, DependencyFields & { name?: string }>;
	packages: Record<string, [string, string?, DependencyFields?, string?]>;
}

export interface Installed {
	name: string;
	version: string;
}

export interface Advisory {
	source: "npm" | "OSV";
	id: string;
	severity: string;
	title: string;
	pkg: string;
}

const installedNames = (fields: DependencyFields = {}): string[] => [
	...Object.keys(fields.dependencies ?? {}),
	...Object.keys(fields.optionalDependencies ?? {}),
	...Object.keys(fields.peerDependencies ?? {}),
];

const parentKey = (key: string): string | null => {
	const parts = key.split("/");
	const last = parts.at(-2)?.startsWith("@") ? 2 : 1;
	return parts.length > last ? parts.slice(0, -last).join("/") : null;
};

const resolveKey = (
	lock: Lockfile,
	from: string | null,
	name: string,
): string | null => {
	for (let scope = from; scope !== null; scope = parentKey(scope)) {
		if (lock.packages[`${scope}/${name}`]) return `${scope}/${name}`;
	}
	return lock.packages[name] ? name : null;
};

export const runtimeClosure = (
	lock: Lockfile,
	roots: string[],
): Installed[] => {
	const workspaceByName = new Map(
		Object.values(lock.workspaces).flatMap((workspace) =>
			workspace.name ? [[workspace.name, workspace] as const] : [],
		),
	);
	const seen = new Set<string>();
	const found = new Map<string, Installed>();
	const queue: [string | null, string][] = roots.map((root) => [null, root]);
	while (queue.length > 0) {
		const [from, name] = queue.shift() ?? [null, ""];
		const key = resolveKey(lock, from, name);
		if (key === null || seen.has(key)) continue;
		seen.add(key);
		const [spec = "", , fields] = lock.packages[key] ?? [];
		const at = spec.lastIndexOf("@");
		const version = spec.slice(at + 1);
		const workspace = version.startsWith("workspace:")
			? workspaceByName.get(name)
			: undefined;
		if (workspace === undefined) {
			found.set(spec, { name: spec.slice(0, at), version });
		}
		for (const child of installedNames(workspace ?? fields)) {
			queue.push([workspace === undefined ? key : name, child]);
		}
	}
	return [...found.values()].sort((a, b) =>
		`${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`),
	);
};

export const failing = (advisory: Advisory): boolean =>
	!["low", "moderate", "medium"].includes(advisory.severity.toLowerCase());

export const npmAdvisories = async (
	installed: Installed[],
): Promise<Advisory[]> => {
	const body: Record<string, string[]> = {};
	for (const { name, version } of installed) {
		body[name] = [...(body[name] ?? []), version];
	}
	const response = await fetch(
		"https://registry.npmjs.org/-/npm/v1/security/advisories/bulk",
		{
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(body),
		},
	);
	if (!response.ok) {
		throw new Error(`npm advisory API answered ${response.status}`);
	}
	// SAFETY: the bulk endpoint returns advisories keyed by package name.
	const result = (await response.json()) as Record<
		string,
		{
			url: string;
			title: string;
			severity: string;
			vulnerable_versions: string;
		}[]
	>;
	return Object.entries(result).flatMap(([name, advisories]) =>
		advisories.flatMap((advisory) =>
			installed.flatMap((pkg) =>
				pkg.name === name &&
				Bun.semver.satisfies(pkg.version, advisory.vulnerable_versions)
					? [
							{
								source: "npm" as const,
								id: advisory.url,
								severity: advisory.severity,
								title: advisory.title,
								pkg: `${pkg.name}@${pkg.version}`,
							},
						]
					: [],
			),
		),
	);
};

export const lockfilePackages = (lock: Lockfile): Installed[] => [
	...new Map(
		Object.values(lock.packages).flatMap(([spec = ""]) => {
			const at = spec.lastIndexOf("@");
			const version = spec.slice(at + 1);
			return at <= 0 || version.includes(":")
				? []
				: [[spec, { name: spec.slice(0, at), version }] as const];
		}),
	).values(),
];

export const isMalware = (id: string): boolean => id.startsWith("MAL-");

const osvMatches = async (
	installed: Installed[],
): Promise<{ id: string; pkg: string }[]> => {
	const matches: { id: string; pkg: string }[] = [];
	for (let start = 0; start < installed.length; start += 1000) {
		const batch = installed.slice(start, start + 1000);
		const response = await fetch("https://api.osv.dev/v1/querybatch", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				queries: batch.map(({ name, version }) => ({
					package: { name, ecosystem: "npm" },
					version,
				})),
			}),
		});
		if (!response.ok) throw new Error(`OSV answered ${response.status}`);
		// SAFETY: querybatch returns one result per query, in query order.
		const { results } = (await response.json()) as {
			results: { vulns?: { id: string }[] }[];
		};
		for (const [index, result] of results.entries()) {
			const pkg = batch[index];
			for (const { id } of result.vulns ?? []) {
				matches.push({ id, pkg: pkg ? `${pkg.name}@${pkg.version}` : "" });
			}
		}
	}
	return matches;
};

export const osvAdvisories = async (
	installed: Installed[],
): Promise<Advisory[]> =>
	Promise.all(
		(await osvMatches(installed)).map(async ({ id, pkg }) => {
			const detail = await fetch(`https://api.osv.dev/v1/vulns/${id}`);
			// SAFETY: the vulns endpoint returns one OSV record.
			const record = (await detail.json()) as {
				summary?: string;
				database_specific?: { severity?: string };
			};
			return {
				source: "OSV" as const,
				id,
				severity: isMalware(id)
					? "malware"
					: (record.database_specific?.severity ?? "unknown"),
				title: record.summary ?? id,
				pkg,
			};
		}),
	);

const main = async (): Promise<void> => {
	// SAFETY: bun writes bun.lock as JSONC with these top-level fields.
	const lock = Bun.JSONC.parse(
		await Bun.file(join(REPO_ROOT, "bun.lock")).text(),
	) as Lockfile;
	const roots = publishablePackages(REPO_ROOT).flatMap(
		({ manifest }) => manifest.name ?? [],
	);
	const installed = runtimeClosure(lock, roots);
	console.log(
		`${installed.length} third-party packages install with the ${roots.length} public mailemon packages.`,
	);
	const advisories = [
		...(await npmAdvisories(installed)),
		...(await osvAdvisories(installed)),
	];
	for (const advisory of advisories) {
		console.log(
			`${failing(advisory) ? "FAIL" : "note"}  ${advisory.source} ${advisory.severity}  ${advisory.pkg}  ${advisory.title}  ${advisory.id}`,
		);
	}
	const failures = advisories.filter(failing).length;
	const everything = lockfilePackages(lock);
	const malware = (await osvMatches(everything)).filter(({ id }) =>
		isMalware(id),
	);
	console.log(
		`${everything.length} packages in bun.lock checked against OSV malware reports.`,
	);
	for (const { id, pkg } of malware) {
		console.log(`FAIL  OSV malware  ${pkg}  ${id}`);
	}
	if (failures > 0 || malware.length > 0) {
		console.error(
			`\n${failures} high, critical or unrated advisories affect what merchants install; ${malware.length} malware reports match bun.lock.`,
		);
		process.exit(1);
	}
	console.log(
		"No high or critical advisories for shipped packages and no malware in bun.lock.",
	);
};

if (import.meta.main) await main();
