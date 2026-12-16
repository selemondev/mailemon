import { fileURLToPath } from "node:url";

import { normalize } from "pathe";
import type { Plugin } from "vite";

const DEFAULT_EXPORT = /export default (?:function )?([\w$]+)/;

const SERVER_RUNTIME = /(["'])svelte\/internal\/server\1/;

const SVELTE_FILE = /\.svelte$/;

const RECORDING_RUNTIME = import.meta.url.endsWith(".ts")
	? normalize(fileURLToPath(new URL("../svelte/recording.ts", import.meta.url)))
	: "mailemon/internal/server";

export const instrumentComponent = (code: string): string => {
	const name = DEFAULT_EXPORT.exec(code)?.[1];
	if (name === undefined || !SERVER_RUNTIME.test(code)) return code;
	const runtime = JSON.stringify(RECORDING_RUNTIME);
	const instrumented = code.replace(SERVER_RUNTIME, () => runtime);
	return `${instrumented}\nimport { markInstrumented as $$markInstrumented } from ${runtime};\n$$markInstrumented(${name});\n`;
};

export const compileTemplates = (): Plugin => ({
	name: "mailemon:compile",
	enforce: "post",
	transform: {
		filter: { id: SVELTE_FILE },
		handler(code) {
			return { code: instrumentComponent(code), map: null };
		},
	},
});
