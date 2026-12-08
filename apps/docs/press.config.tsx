import { codeTheme } from "@mailemon/theme/code-theme";
import { rehypeCodeDefaultOptions } from "fumadocs-core/mdx-plugins";
import { applyMdxPreset } from "fumadocs-mdx/config";
import { defineDocs } from "fumadocs-mdx/macro";
import { transformerTwoslash } from "fumadocs-twoslash";
import { createFileSystemTypesCache } from "fumadocs-twoslash/cache-fs";
import { createPress } from "fumapress";
import { metaSchema, pageSchema } from "fumapress/schema";

import { codeIcons, remarkCodeBlocks } from "./code-blocks";
import { renderPage } from "./src/ui/layout";
import { SearchDialog } from "./src/ui/search";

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
	site: {
		name: "Mailemon",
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
						<span>Mailemon</span>
					</span>
				),
			},
		},
	},
	head: [
		{
			tag: "link",
			attrs: { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
		},
		{
			tag: "link",
			attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
		},
	],
});
