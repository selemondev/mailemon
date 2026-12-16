import { statSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import type { ColorSchemeMode } from "../core/types.js";
import type { ExportOptions } from "./export.js";

export type Command =
	| { name: "help"; exitCode: 0 | 1 }
	| { name: "export"; options: ExportOptions }
	| { name: "check"; dir: string; colorScheme: ColorSchemeMode }
	| {
			name: "dev";
			dir: string;
			port: number;
			colorScheme: ColorSchemeMode;
	  };

const EMAIL_FOLDERS = ["emails", "src/lib/emails", "src/emails"] as const;

export const USAGE = `Usage: mailemon <command> [options]

Commands:
  dev      Preview every template in a browser and reload it on each change
  export   Render every template to HTML
  check    Render every template and list problems; exits with 1 on any error

Templates are the .svelte files in the folder. Files and folders that start with _ are skipped.
A template can export previewProps from <script module> to set its props.

Options:
  --dir <path>           Template folder (first existing: ${EMAIL_FOLDERS.join(", ")})
  --color-scheme <mode>  designed, light-only or auto (default: designed)
  --port <number>        Port of the dev preview (default: 3000)
  --out <path>           Folder for the export output (default: out)
  --extension <ext>      Extension of the exported HTML files (default: html)
  --plain-text           Also export a .txt file for each template
  --minify               Minify the exported HTML
  --help                 Show this help`;

const COLOR_SCHEMES: readonly ColorSchemeMode[] = [
	"designed",
	"light-only",
	"auto",
];

const COMMANDS = ["dev", "export", "check"] as const;

const MAX_PORT = 65_535;

const parseColorScheme = (value: string): ColorSchemeMode => {
	const mode = COLOR_SCHEMES.find((scheme) => scheme === value);
	if (mode === undefined) {
		throw new Error(
			`--color-scheme must be one of ${COLOR_SCHEMES.join(", ")}. Got "${value}".`,
		);
	}
	return mode;
};

const parsePort = (value: string): number => {
	const port = Number(value);
	if (!/^\d+$/.test(value) || port < 1 || port > MAX_PORT) {
		throw new Error(
			`--port must be a whole number from 1 to ${MAX_PORT}. Got "${value}".`,
		);
	}
	return port;
};

export const parseCommand = (
	argv: readonly string[],
	root = process.cwd(),
): Command => {
	const { positionals, values } = parseArgs({
		args: [...argv],
		allowPositionals: true,
		options: {
			dir: { type: "string" },
			"color-scheme": { type: "string", default: "designed" },
			port: { type: "string", default: "3000" },
			out: { type: "string", default: "out" },
			extension: { type: "string", default: "html" },
			"plain-text": { type: "boolean", default: false },
			minify: { type: "boolean", default: false },
			help: { type: "boolean", default: false },
		},
	});
	const name = COMMANDS.find((command) => command === positionals[0]);
	if (values.help) return { name: "help", exitCode: 0 };
	if (name === undefined || positionals.length > 1) {
		return { name: "help", exitCode: 1 };
	}
	const colorScheme = parseColorScheme(values["color-scheme"]);
	const dir =
		values.dir ??
		EMAIL_FOLDERS.find((folder) =>
			statSync(resolve(root, folder), { throwIfNoEntry: false })?.isDirectory(),
		) ??
		EMAIL_FOLDERS[0];
	if (name === "dev") {
		return {
			name,
			dir,
			port: parsePort(values.port),
			colorScheme,
		};
	}
	if (name === "check") return { name, dir, colorScheme };
	return {
		name: "export",
		options: {
			dir,
			out: values.out,
			extension: values.extension.replace(/^\./, ""),
			plainText: values["plain-text"],
			minify: values.minify,
			colorScheme,
		},
	};
};
