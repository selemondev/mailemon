import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { measure, PROPS, report } from "./measure.mjs";

const started = performance.now();
const fromMailemon = createRequire(
	new URL("../../packages/mailemon/package.json", import.meta.url),
);
const load = (name) => import(pathToFileURL(fromMailemon.resolve(name)).href);
const [{ createServer }, { svelte }, { mailemon }] = await Promise.all([
	load("vite"),
	load("@sveltejs/vite-plugin-svelte"),
	import("../../packages/mailemon/dist/vite/index.js"),
]);
const [name, mode] = process.argv.slice(2);
const dist = (path) =>
	fileURLToPath(
		new URL(`../../packages/mailemon/dist/${path}`, import.meta.url),
	);
const server = await createServer({
	root: fileURLToPath(new URL("..", import.meta.url)),
	configFile: false,
	logLevel: "silent",
	appType: "custom",
	server: { middlewareMode: true, hmr: false, ws: false },
	plugins: [
		{
			name: "benchmark:svelte-from-mailemon",
			enforce: "pre",
			resolveId: (id) =>
				id === "svelte" || id.startsWith("svelte/")
					? fromMailemon.resolve(id)
					: null,
		},
		...mailemon({ preview: false }).filter(
			(plugin) => mode === "compiled" || plugin.name !== "mailemon:compile",
		),
		svelte({ configFile: false, compilerOptions: { dev: false } }),
	],
	resolve: {
		alias: [
			{ find: /^mailemon$/, replacement: dist("index.js") },
			{
				find: /^mailemon\/internal\/server$/,
				replacement: dist("svelte/recording.js"),
			},
		],
	},
});
const { render } = await server.ssrLoadModule("mailemon");
const starter = name.startsWith("starter-");
const file = starter
	? fileURLToPath(
			new URL(
				`../../templates/emails/${name.slice("starter-".length)}.svelte`,
				import.meta.url,
			),
		)
	: fileURLToPath(
			new URL(`../emails/mailemon/${name}.svelte`, import.meta.url),
		);
const module = await server.ssrLoadModule(file);
const props = starter ? module.previewProps : PROPS[name];
const renderEmail = async () => (await render(module.default, { props })).html;
await renderEmail();
const coldMs = performance.now() - started;
report({
	...(await measure(renderEmail, mode === "compiled" ? 3000 : 60)),
	coldMs,
});
await server.close();
