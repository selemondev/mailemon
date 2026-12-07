import type * as PageTree from "fumadocs-core/page-tree";
import { findPath } from "fumadocs-core/page-tree";
import { ArrowRight } from "lucide-react";

interface StartingPath {
	url: string;
	name: PageTree.Item["name"];
	description: PageTree.Item["description"];
}

const pageAt = (tree: PageTree.Root, url: string): StartingPath | undefined => {
	const node = findPath(
		tree.children,
		(item) => item.type === "page" && item.url === url,
	)?.at(-1);
	return node?.type === "page"
		? { url: node.url, name: node.name, description: node.description }
		: undefined;
};

const sectionAt = (
	tree: PageTree.Root,
	name: string,
): StartingPath | undefined => {
	const folder = tree.children.find(
		(node) => node.type === "folder" && node.name === name,
	);
	if (folder?.type !== "folder") return undefined;
	const first =
		folder.index ?? folder.children.find((node) => node.type === "page");
	return first?.type === "page"
		? { url: first.url, name: folder.name, description: folder.description }
		: undefined;
};

export function DocsHome({
	tree,
	description,
}: {
	tree: PageTree.Root;
	description?: string;
}) {
	const paths = [
		pageAt(tree, "/tutorials/first-email"),
		pageAt(tree, "/guides/sveltekit-setup"),
		sectionAt(tree, "Components"),
		pageAt(tree, "/testing/check-in-ci"),
		sectionAt(tree, "Reference"),
	].filter((path) => path !== undefined);

	return (
		<section className="docs-home not-prose">
			<div className="docs-home-scene">
				<div className="docs-home-copy">
					<img
						className="docs-home-mark"
						src="/favicon.svg"
						alt=""
						width={56}
						height={56}
					/>
					<h1 className="docs-home-title">Mailemon documentation</h1>
					{description === undefined ? null : (
						<p className="docs-home-lede">{description}</p>
					)}
				</div>
				<iframe
					className="docs-home-email docs-home-email-light"
					src="/examples/welcome.html"
					title="Welcome email rendered by Mailemon"
					tabIndex={-1}
					loading="lazy"
				/>
				<iframe
					className="docs-home-email docs-home-email-dark"
					src="/examples/welcome.dark.html"
					title="Welcome email rendered by Mailemon in dark mode"
					tabIndex={-1}
					loading="lazy"
				/>
			</div>
			<nav className="docs-home-paths" aria-label="Starting points">
				{paths.map((page) => (
					<a key={page.url} href={page.url} className="docs-home-path">
						<span className="docs-home-path-title">{page.name}</span>
						{page.description === undefined ? null : (
							<span className="docs-home-path-description">
								{page.description}
							</span>
						)}
						<ArrowRight aria-hidden="true" />
					</a>
				))}
			</nav>
		</section>
	);
}
