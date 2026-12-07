import { plugin } from "bun";
import { compile } from "svelte/compiler";

import { annotateComponent } from "../../src/compiler/annotate.ts";

const LIBRARY = new URL("../../src/index.ts", import.meta.url).pathname;

plugin({
	name: "svelte-server",
	setup(build) {
		build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
			const source = await Bun.file(path).text();
			const result = compile(source, {
				filename: path,
				generate: "server",
				experimental: { async: true },
			});
			return {
				contents: annotateComponent(result.js.code, source, path, LIBRARY).code,
				loader: "js",
			};
		});
	},
});
