import { spawnSync } from "node:child_process";
import {
	cpSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";

import { exampleKey, isPreviewMeta } from "../code-blocks";

const docsDir = join(import.meta.dirname, "..");
const contentDir = join(docsDir, "content");
const workDir = join(docsDir, ".examples");
const outDir = join(docsDir, "public/examples");
const startersDir = join(docsDir, "../../templates/emails");

const collectMdx = (dir: string): string[] =>
	readdirSync(dir)
		.sort()
		.flatMap((entry) => {
			const full = join(dir, entry);
			if (statSync(full).isDirectory()) return collectMdx(full);
			return entry.endsWith(".mdx") ? [full] : [];
		});

const fence = /^```svelte([^\n]*)\n([\s\S]*?)^```$/gm;

const framing = (snippet: string): string => {
	if (/<Body[\s>]/.test(snippet)) return "<Example />";
	if (/<Container[\s>]/.test(snippet)) {
		return `<Body label="Example">
	<Section padding="24px 12px">
		<Example />
	</Section>
</Body>`;
	}
	return `<Body label="Example">
	<Section padding="24px 12px">
		<Container padding="32px 40px" class="card">
			<Example />
		</Container>
	</Section>
</Body>`;
};

const wrapper = (key: string, snippet: string) => `<script lang="ts">
	import { Body, Container, Section } from "mailemon";

	import Theme from "./_theme.svelte";
	import Example from "./_${key}.svelte";
</script>

<Theme />
${framing(snippet)}
`;

rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir, { recursive: true });

for (const entry of readdirSync(startersDir)) {
	if (entry.startsWith("_"))
		cpSync(join(startersDir, entry), join(workDir, entry));
}
cpSync(join(startersDir, "welcome.svelte"), join(workDir, "_welcome.svelte"));
writeFileSync(
	join(workDir, "welcome.svelte"),
	`<script lang="ts">
	import Welcome from "./_welcome.svelte";

	const brand = {
		name: "Mailemon",
		address: "github.com/selemondev/mailemon",
		logo: { src: "/apple-touch-icon.png", darkSrc: "/apple-touch-icon.png", width: 40, height: 40 },
	};
</script>

<Welcome {brand} name="Ada" email="ada@example.com" startUrl="https://github.com/selemondev/mailemon" />
`,
);

let examples = 0;
for (const file of collectMdx(contentDir)) {
	const source = readFileSync(file, "utf8");
	let index = 0;
	for (const match of source.matchAll(fence)) {
		if (!isPreviewMeta(match[1] ?? "")) continue;
		const key = exampleKey(relative(contentDir, file), index);
		index += 1;
		const snippet = match[2] ?? "";
		writeFileSync(join(workDir, `_${key}.svelte`), snippet);
		writeFileSync(join(workDir, `${key}.svelte`), wrapper(key, snippet));
		examples += 1;
	}
}

rmSync(outDir, { recursive: true, force: true });
const result = spawnSync(
	"node",
	[
		join(docsDir, "../../packages/mailemon/dist/cli/index.js"),
		"export",
		"--dir",
		workDir,
		"--out",
		outDir,
	],
	{
		cwd: docsDir,
		stdio: "inherit",
	},
);
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

for (const entry of readdirSync(outDir)) {
	if (!entry.endsWith(".html")) continue;
	const html = readFileSync(join(outDir, entry), "utf8");
	const dark = html
		.replaceAll(/\(\s*prefers-color-scheme\s*:\s*dark\s*\)/g, "(min-width:0px)")
		.replaceAll(
			/\(\s*prefers-color-scheme\s*:\s*light\s*\)/g,
			"(max-width:0px)",
		);
	writeFileSync(join(outDir, entry.replace(/\.html$/, ".dark.html")), dark);
}
console.log(
	`Rendered ${examples} component examples and the welcome email to public/examples/`,
);
