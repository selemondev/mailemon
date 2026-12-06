import { fileURLToPath } from "node:url";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [svelte()],
	build: {
		outDir: fileURLToPath(
			new URL("../../packages/mailemon/dist/preview", import.meta.url),
		),
		emptyOutDir: true,
	},
	server: {
		proxy: {
			"/api": `http://localhost:${process.env.MAILEMON_PORT ?? "3000"}`,
		},
	},
});
