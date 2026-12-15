import { codeTheme } from "@mailemon/theme/code-theme";
import { rehypeCodeDefaultOptions } from "fumadocs-core/mdx-plugins";
import { applyMdxPreset } from "fumadocs-mdx/config";
import { defineDocs } from "fumadocs-mdx/macro";
import { transformerTwoslash } from "fumadocs-twoslash";
import { createFileSystemTypesCache } from "fumadocs-twoslash/cache-fs";
import { createPress, type HeadTag, recommendedPreset } from "fumapress";
import { metaSchema, pageSchema } from "fumapress/schema";

import { codeIcons, remarkCodeBlocks } from "./code-blocks";
import { renderPage } from "./src/ui/layout";
import { getOgFonts, getOgImages } from "./src/ui/og-assets";
import { docsOgProps, OgImage } from "./src/ui/og-image";
import { SearchDialog } from "./src/ui/search";
import { placementOf } from "./src/ui/sections";

const SITE_NAME = "Mailemon";

const svelteModules = `declare module "*.svelte" {
	import type { Component } from "svelte";
	const component: Component<any>;
	export default component;
}
`;

const docs = defineDocs({
	dir: "content",
	docs: {
		async: true,
		schema: pageSchema,
		mdxOptions: applyMdxPreset({
			remarkPlugins: (plugins) => [remarkCodeBlocks, ...plugins],
			rehypeCodeOptions: {
				themes: { light: codeTheme, dark: codeTheme },
				icon: codeIcons,
				transformers: [
					...(rehypeCodeDefaultOptions.transformers ?? []),
					transformerTwoslash({
						langs: ["ts", "tsx", "js"],
						explicitTrigger: false,
						typesCache: createFileSystemTypesCache(),
						twoslashOptions: {
							compilerOptions: { types: ["node"] },
							extraFiles: {
								"svelte-modules.d.ts": svelteModules,
							},
						},
					}),
				],
			},
		}),
		lastModified: true,
		postprocess: {
			includeProcessedMarkdown: true,
		},
	},
	meta: {
		schema: metaSchema,
	},
});

export const app = createPress(docs.toFumadocsSource());

export default app.config({
	preset: recommendedPreset({
		ogImage: {
			options: {
				fonts: getOgFonts(),
				images: getOgImages(),
				quality: 92,
			},
			async getImage(page) {
				const loader = await this.getLoader();
				const placement = placementOf(
					loader.getPageTree(page.locale),
					page.url,
				);
				return {
					node: (
						<OgImage
							{...docsOgProps({
								title: page.data.title ?? SITE_NAME,
								description: page.data.description,
								url: page.url,
								section: placement?.section,
								group: placement?.group,
							})}
						/>
					),
				};
			},
		},
	}),
	site: {
		name: SITE_NAME,
		baseUrl: `https://mailemon.senly.dev${import.meta.env.BASE_URL}`,
	},
	ui: {
		renderPage,
		providerProps: { search: { SearchDialog } },
		layoutProps: {
			githubUrl: "https://github.com/selemondev/mailemon",
			nav: {
				title: (
					<span className="inline-flex items-center gap-2">
						<img
							src="/favicon.svg"
							alt=""
							width={24}
							height={24}
							className="size-6 shrink-0"
						/>
						<span>{SITE_NAME}</span>
					</span>
				),
			},
		},
	},
	head({ page }) {
		if (!page) {
			return [
				{
					tag: "link",
					attrs: { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
				},
				{
					tag: "link",
					attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
				},
			];
		}

		const pageTitle = page.data.title ?? SITE_NAME;
		const isHome = page.slugs.length === 0;
		const ogTitle = isHome
			? `${SITE_NAME} documentation`
			: `${pageTitle} | ${SITE_NAME}`;
		const ogAlt = isHome
			? `${SITE_NAME} documentation`
			: `${pageTitle} | ${SITE_NAME} documentation`;
		const imageSegments = isHome
			? ["index.webp"]
			: [...page.slugs.slice(0, -1), `${page.slugs.at(-1)}.webp`];
		const imageUrl = this.absoluteUrl(`/${imageSegments.join("/")}`);

		const tags: HeadTag[] = [
			{ tag: "title", children: ogTitle },
			{ tag: "meta", attrs: { property: "og:title", content: ogTitle } },
			{ tag: "meta", attrs: { property: "og:type", content: "article" } },
			{
				tag: "meta",
				attrs: { property: "og:image:type", content: "image/webp" },
			},
			{ tag: "meta", attrs: { property: "og:image:alt", content: ogAlt } },
			{
				tag: "meta",
				attrs: { name: "twitter:card", content: "summary_large_image" },
			},
			{ tag: "meta", attrs: { name: "twitter:title", content: ogTitle } },
			{ tag: "meta", attrs: { name: "twitter:image", content: imageUrl } },
			{ tag: "meta", attrs: { name: "twitter:image:alt", content: ogAlt } },
		];

		if (page.data.description) {
			tags.push({
				tag: "meta",
				attrs: {
					name: "twitter:description",
					content: page.data.description,
				},
			});
		}

		return tags;
	},
});
