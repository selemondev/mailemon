import { $ } from "bun";

type TurboList = { packages: { items: { name: string; path: string }[] } };

const list: TurboList = await $`bunx turbo ls --output=json`.quiet().json();
const workspaces = list.packages.items.toSorted(
	(a, b) => b.path.length - a.path.length,
);
const changed = (await Bun.stdin.text()).split("\n").filter(Boolean);

const names = new Set<string>();
for (const file of changed) {
	const owner = workspaces.find((w) => file.startsWith(`${w.path}/`));
	if (owner) names.add(owner.name);
}

for (const name of names) console.log(`--filter=${name}`);
