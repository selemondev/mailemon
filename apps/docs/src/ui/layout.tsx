import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
	PageLastUpdate,
} from "fumadocs-ui/layouts/notebook/page";
import type { RenderPageProps } from "fumapress";

import type { app } from "../../press.config";
import { DocsHome } from "./home";
import { sectionIcon, sectionOf } from "./sections";
import { transformTab } from "./tabs";

export function renderPage({
	layoutProps,
	pageData,
	toc,
	body,
	slots,
	slugs,
}: RenderPageProps<typeof app>) {
	const layout = {
		...layoutProps,
		tabMode: "navbar" as const,
		tabs: { transform: transformTab },
	};

	if (slugs.length === 0) {
		return (
			<DocsLayout {...layout}>
				<DocsPage
					toc={toc}
					breadcrumb={{ enabled: false }}
					footer={{ enabled: false }}
				>
					<DocsHome
						tree={layoutProps.tree}
						description={pageData.description}
					/>
					<DocsBody>{body}</DocsBody>
				</DocsPage>
			</DocsLayout>
		);
	}

	const section = sectionOf(layoutProps.tree, pageData.url);
	return (
		<DocsLayout {...layout}>
			<DocsPage toc={toc} full={pageData.full} breadcrumb={{ enabled: false }}>
				<header className="docs-header">
					{section === undefined ? null : (
						<p className="docs-section">
							{sectionIcon(section)}
							{section}
						</p>
					)}
					<div className="docs-title-row">
						<DocsTitle>{pageData.title}</DocsTitle>
						<div className="docs-actions">
							{slots["core:markdown"]?.element}
							{slots["core:view-options"]?.element}
						</div>
					</div>
					<DocsDescription>{pageData.description}</DocsDescription>
				</header>
				<DocsBody>{body}</DocsBody>
				{pageData.lastModified ? (
					<PageLastUpdate date={pageData.lastModified} />
				) : null}
			</DocsPage>
		</DocsLayout>
	);
}
