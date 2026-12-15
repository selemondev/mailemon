import {
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

export const REPO_ROOT = resolve(import.meta.dirname, "../..");
export const DOCS_SOURCE_DIR = join(REPO_ROOT, "apps/docs/content");
export const PACKAGE_DOCS_DIR = join(REPO_ROOT, "packages/mailemon/docs");

export interface DocPage {
	slug: string;
	relPath: string;
	title: string;
	description: string;
	markdown: string;
}

export interface Frontmatter {
	title: string;
	description: string;
	body: string;
}

interface SectionMeta {
	title?: string;
	pages?: string[];
}

const readSectionMeta = (metaPath: string): SectionMeta => {
	// SAFETY: Fumapress validates every section meta.json against metaSchema at build time.
	return JSON.parse(readFileSync(metaPath, "utf8")) as SectionMeta;
};

export const parseFrontmatter = (raw: string): Frontmatter => {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
	if (match === null) {
		return { title: "", description: "", body: raw };
	}
	const header = match[1] ?? "";
	const body = (match[2] ?? "").trimStart();
	let title = "";
	let description = "";
	for (const line of header.split(/\r?\n/)) {
		const titleMatch = /^title:\s*(.+)$/.exec(line);
		if (titleMatch?.[1] !== undefined) {
			title = titleMatch[1].trim().replace(/^["']|["']$/g, "");
		}
		const descMatch = /^description:\s*(.+)$/.exec(line);
		if (descMatch?.[1] !== undefined) {
			description = descMatch[1].trim().replace(/^["']|["']$/g, "");
		}
	}
	return { title, description, body };
};

const toPlainMarkdown = (raw: string): string => {
	const { title, description, body } = parseFrontmatter(raw);
	const cleaned = body
		.replace(/^<\/?(?:Steps|Step)>\r?\n?/gm, "")
		.replace(
			/<Callout(?:\s+[^>]*)?>\r?\n?([\s\S]*?)\r?\n?<\/Callout>/g,
			(_match, inner: string) =>
				inner
					.trim()
					.split(/\r?\n/)
					.map((line) => (line.trim() === "" ? ">" : `> ${line.trim()}`))
					.join("\n"),
		)
		.replace(/^```(\w+)(.*)$/gm, (line, lang: string, meta: string) => {
			if (meta.trim() === "") return line;
			const tabMatch = /\btab="([^"]+)"/.exec(meta);
			const titleMatch = /\btitle="([^"]+)"/.exec(meta);
			const label =
				titleMatch !== null && tabMatch !== null
					? `${titleMatch[1]} (${tabMatch[1]})`
					: (tabMatch?.[1] ?? titleMatch?.[1]);
			return label === undefined
				? `\`\`\`${lang}`
				: `<!-- ${label} -->\n\`\`\`${lang}`;
		})
		.replace(/\n{3,}/g, "\n\n");
	const lines: string[] = [];
	if (title !== "") lines.push(`# ${title}`, "");
	if (description !== "") lines.push(`> ${description}`, "");
	lines.push(cleaned.trim(), "");
	return lines.join("\n");
};

const withoutGroups = (relPath: string): string =>
	relPath.replace(/(^|\/)\([^/]+\)\//g, "$1");

const collectMdxFiles = (dir: string): string[] => {
	const results: string[] = [];
	for (const entry of readdirSync(dir).sort()) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) {
			results.push(...collectMdxFiles(full));
		} else if (entry.endsWith(".mdx")) {
			results.push(full);
		}
	}
	return results;
};

export const buildPackageDocs = (): Map<string, string> => {
	const files = collectMdxFiles(DOCS_SOURCE_DIR);
	const pages = new Map<string, DocPage>();
	const outputs = new Map<string, string>();

	for (const file of files) {
		const relMdx = withoutGroups(
			relative(DOCS_SOURCE_DIR, file).replaceAll("\\", "/"),
		);
		const relMd = relMdx.replace(/\.mdx$/, ".md");
		const slug = relMdx.replace(/\.mdx$/, "");
		const raw = readFileSync(file, "utf8");
		const { title, description } = parseFrontmatter(raw);
		const markdown = toPlainMarkdown(raw);
		pages.set(slug, { slug, relPath: relMd, title, description, markdown });
		outputs.set(relMd, markdown);
	}

	const sectionDirs = new Map(
		files.map((file) => {
			const dir = dirname(file);
			return [
				withoutGroups(
					`${relative(DOCS_SOURCE_DIR, dir).replaceAll("\\", "/")}/`,
				).slice(0, -1),
				dir,
			];
		}),
	);
	const sections = [
		"tutorials",
		"guides",
		"components",
		"integrations",
		"testing",
		"reference",
		"concepts",
	];
	const llmsLines: string[] = [
		"# Mailemon",
		"",
		"> Build HTML emails from Svelte 5 components and vanilla CSS with dark mode for Gmail, Outlook and Apple Mail.",
		"",
		"These markdown files are bundled inside the installed `mailemon` package (`node_modules/mailemon/docs/`).",
		"",
	];

	const indexPage = pages.get("index");
	if (indexPage !== undefined) {
		llmsLines.push(
			`- [${indexPage.title}](./${indexPage.relPath}): ${indexPage.description}`,
			"",
		);
	}

	for (const section of sections) {
		const sectionDir = sectionDirs.get(section);
		if (sectionDir === undefined) continue;
		const metaPath = join(sectionDir, "meta.json");
		const meta = readSectionMeta(metaPath);
		llmsLines.push(`## ${meta.title ?? section}`, "");
		for (const pageName of meta.pages ?? []) {
			const page = pages.get(`${section}/${pageName}`);
			if (page === undefined) continue;
			llmsLines.push(
				`- [${page.title}](./${page.relPath}): ${page.description}`,
			);
		}
		llmsLines.push("");
	}

	outputs.set("llms.txt", llmsLines.join("\n"));
	return outputs;
};

const sync = (): void => {
	const outputs = buildPackageDocs();
	rmSync(PACKAGE_DOCS_DIR, { recursive: true, force: true });
	for (const [relPath, content] of outputs) {
		const target = join(PACKAGE_DOCS_DIR, relPath);
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, content, "utf8");
	}
	console.log(`Synced ${outputs.size} doc files to packages/mailemon/docs/`);
};

if (import.meta.main) sync();
