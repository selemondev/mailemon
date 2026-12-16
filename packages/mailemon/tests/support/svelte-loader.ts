import { plugin } from "bun";
import { compile } from "svelte/compiler";

import { instrumentComponent } from "../../src/compiler/annotate.ts";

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
				contents: instrumentComponent(result.js.code),
				loader: "js",
			};
		});
	},
});
