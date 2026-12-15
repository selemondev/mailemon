import type * as PageTree from "fumadocs-core/page-tree";
import {
	Blocks,
	BookOpen,
	Braces,
	Lightbulb,
	ListChecks,
	Send,
} from "lucide-react";
import type { ReactNode } from "react";

const sectionIcons = new Map<string, ReactNode>([
	["Get started", <BookOpen key="get-started" />],
	["Components", <Blocks key="components" />],
	["Integrations", <Send key="integrations" />],
	["Testing", <ListChecks key="testing" />],
	["Reference", <Braces key="reference" />],
	["Concepts", <Lightbulb key="concepts" />],
]);

export const sectionIcon = (name: string): ReactNode => sectionIcons.get(name);

export interface PagePlacement {
	section: string;
	group?: string;
}

const sectionDescriptions = new Map<string, string>([
	["Get started", "Install Mailemon and build a first email"],
	["Components", "Svelte 5 components for email layout and content"],
	["Integrations", "Send rendered emails through an email provider"],
	["Testing", "Check email templates in CI and unit tests"],
	["Reference", "APIs, CLI commands, and CSS tokens"],
	["Concepts", "Rendering, dark mode, and email CSS rules"],
]);

export const sectionDescriptionOf = (
	section: string | undefined,
): string | undefined =>
	section === undefined ? undefined : sectionDescriptions.get(section);

const normalizeUrl = (url: string): string => {
	const stripped = url.replace(/^\/docs(?=\/|$)/, "");
	return stripped === "" ? "/" : stripped;
};

const groupNames = ["Guides", "Tutorials"] as const;

interface GroupMatch {
	found: boolean;
	group?: string;
}

const findGroupInNode = (
	node: PageTree.Node,
	url: string,
	group?: string,
): GroupMatch => {
	if (node.type === "page") {
		return { found: normalizeUrl(node.url) === url, group };
	}
	if (node.type === "folder") {
		const folderName = groupNames.find((name) => name === node.name);
		const nextGroup = node.root === true ? undefined : (folderName ?? group);
		if (node.index && normalizeUrl(node.index.url) === url) {
			return { found: true, group: nextGroup };
		}
		for (const child of node.children) {
			const match = findGroupInNode(child, url, nextGroup);
			if (match.found) return match;
		}
	}
	return { found: false };
};

export const placementOf = (
	tree: PageTree.Root,
	url: string,
): PagePlacement | undefined => {
	const target = normalizeUrl(url);
	for (const node of tree.children) {
		if (node.type !== "folder" || node.root !== true) continue;
		const match = findGroupInNode(node, target);
		if (match.found) {
			const section = [...sectionIcons.keys()].find(
				(name) => name === node.name,
			);
			if (section !== undefined) {
				return match.group !== undefined && match.group !== section
					? { section, group: match.group }
					: { section };
			}
		}
	}
	return undefined;
};

export const sectionOf = (
	tree: PageTree.Root,
	url: string,
): string | undefined => placementOf(tree, url)?.section;
