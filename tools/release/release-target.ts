import {
	publishablePackages,
	REPO_ROOT,
	type WorkspacePackage,
} from "./packages.ts";

export interface ReleaseTarget {
	name: string;
	version: string;
	dir: string;
	distTag: string;
}

const TAG =
	/^(mailemon|@mailemon\/[a-z0-9][a-z0-9-]*)@(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

export const releaseTarget = (
	tag: string,
	packages: WorkspacePackage[],
): ReleaseTarget => {
	const match = TAG.exec(tag);
	if (!match) {
		throw new Error(
			`"${tag}" is not a release tag; expected mailemon@<version> or @mailemon/<package>@<version>`,
		);
	}
	const [, name = "", version = ""] = match;
	const pkg = packages.find(({ manifest }) => manifest.name === name);
	if (!pkg) {
		throw new Error(
			`${name} is not a public mailemon package in this repository`,
		);
	}
	if (pkg.manifest.version !== version) {
		throw new Error(
			`${pkg.dir}/package.json has version ${pkg.manifest.version}; the tag says ${version}`,
		);
	}
	return {
		name,
		version,
		dir: pkg.dir,
		distTag: version.includes("-") ? "next" : "latest",
	};
};

const main = (): void => {
	try {
		const target = releaseTarget(
			process.argv[2] ?? "",
			publishablePackages(REPO_ROOT),
		);
		console.log(
			[
				`name=${target.name}`,
				`version=${target.version}`,
				`dir=${target.dir}`,
				`dist-tag=${target.distTag}`,
			].join("\n"),
		);
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		process.exit(1);
	}
};

if (import.meta.main) main();
