import type { Plugin } from "vite";

const DEFAULT_EXPORT = /export default (?:function )?([\w$]+)/;

const SERVER_RUNTIME = /(["'])svelte\/internal\/server\1/;

const SVELTE_FILE = /\.svelte$/;

export const RECORDING_RUNTIME = "mailemon/internal/server";

export const instrumentComponent = (
	code: string,
	runtime = RECORDING_RUNTIME,
): string => {
	const name = DEFAULT_EXPORT.exec(code)?.[1];
	if (name === undefined || !SERVER_RUNTIME.test(code)) return code;
	const instrumented = code.replace(SERVER_RUNTIME, JSON.stringify(runtime));
	return `${instrumented}\nimport { markInstrumented as $$markInstrumented } from ${JSON.stringify(runtime)};\n$$markInstrumented(${name});\n`;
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
