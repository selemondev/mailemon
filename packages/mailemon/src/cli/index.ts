#!/usr/bin/env node
import { parseArgs } from "node:util";

import type { ColorSchemeMode } from "../core/types.js";
import { exportTemplates } from "./export.js";

const COLOR_SCHEMES: readonly ColorSchemeMode[] = [
	"designed",
	"light-only",
	"auto",
];

const USAGE = `Usage: mailemon export [options]

Renders every .svelte template in a folder to HTML. Files and folders that start with _ are skipped.
A template can export previewProps from <script module> to set its props.

Options:
  --dir <path>           Folder with the templates (default: emails)
  --out <path>           Folder for the output (default: out)
  --extension <ext>      Extension of the HTML files (default: html)
  --color-scheme <mode>  designed, light-only or auto (default: designed)
  --plain-text           Also write a .txt file for each template
  --minify               Minify the HTML
  --help                 Show this help`;

const parseColorScheme = (value: string): ColorSchemeMode => {
	const mode = COLOR_SCHEMES.find((scheme) => scheme === value);
	if (mode === undefined) {
		throw new Error(
			`--color-scheme must be one of ${COLOR_SCHEMES.join(", ")}; got "${value}".`,
		);
	}
	return mode;
};

const main = async (): Promise<number> => {
	const { positionals, values } = parseArgs({
		allowPositionals: true,
		options: {
			dir: { type: "string", default: "emails" },
			out: { type: "string", default: "out" },
			extension: { type: "string", default: "html" },
			"color-scheme": { type: "string", default: "designed" },
			"plain-text": { type: "boolean", default: false },
			minify: { type: "boolean", default: false },
			help: { type: "boolean", default: false },
		},
	});
	if (values.help || positionals[0] !== "export") {
		console.log(USAGE);
		return values.help ? 0 : 1;
	}
	const exported = await exportTemplates({
		dir: values.dir,
		out: values.out,
		extension: values.extension.replace(/^\./, ""),
		plainText: values["plain-text"],
		minify: values.minify,
		colorScheme: parseColorScheme(values["color-scheme"]),
	});
	let errors = 0;
	for (const template of exported) {
		console.log(
			`${template.template}  ${template.bytes.toLocaleString("en")} bytes`,
		);
		for (const diagnostic of template.diagnostics) {
			if (diagnostic.severity === "error") errors += 1;
			console.log(
				`  ${diagnostic.severity}  ${diagnostic.rule}  ${diagnostic.message}`,
			);
		}
	}
	console.log(
		`Exported ${exported.length} templates to ${values.out} with ${errors} errors.`,
	);
	return errors > 0 ? 1 : 0;
};

try {
	process.exitCode = await main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
