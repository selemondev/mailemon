// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
	devToolbar: { enabled: false },
	vite: {
		resolve: {
			dedupe: [
				"@codemirror/language",
				"@codemirror/state",
				"@codemirror/view",
				"@lezer/common",
				"@lezer/highlight",
				"@lezer/lr",
			],
		},
	},
});
