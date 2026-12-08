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

const containsUrl = (node: PageTree.Node, url: string): boolean => {
	if (node.type === "page") return node.url === url;
	if (node.type === "folder") {
		return (
			node.index?.url === url ||
			node.children.some((child) => containsUrl(child, url))
		);
	}
	return false;
};

export const sectionOf = (
	tree: PageTree.Root,
	url: string,
): string | undefined => {
	for (const node of tree.children) {
		if (
			node.type === "folder" &&
			node.root === true &&
			containsUrl(node, url)
		) {
			return [...sectionIcons.keys()].find((name) => name === node.name);
		}
	}
	return undefined;
};
