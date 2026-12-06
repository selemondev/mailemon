#!/usr/bin/env node
import { relative } from "node:path";

import { parseCommand, USAGE } from "./args.js";
import type { Command } from "./args.js";
import { checkTemplates, formatCheckSummary } from "./check.js";
import { createMailer, transportFromEnv } from "./dev/send.js";
import { startPreviewServer } from "./dev/server.js";
import { exportTemplates } from "./export.js";

const run = async (command: Command): Promise<number> => {
	if (command.name === "help") {
		console.log(USAGE);
		return command.exitCode;
	}
	if (command.name === "check") {
		const summary = await checkTemplates(command.dir, command.colorScheme);
		console.log(formatCheckSummary(summary));
		return summary.errors > 0 ? 1 : 0;
	}
	if (command.name === "dev") {
		const server = await startPreviewServer({
			dir: command.dir,
			port: command.port,
			colorScheme: command.colorScheme,
			mailer: createMailer(transportFromEnv(process.env)),
		});
		console.log(
			`Previewing ${relative(process.cwd(), command.dir) || "."} at ${server.url}`,
		);
		const stop = (): void => {
			server.close().then(
				() => process.exit(0),
				() => process.exit(1),
			);
		};
		process.once("SIGINT", stop);
		process.once("SIGTERM", stop);
		return 0;
	}
	const { options } = command;
	const exported = await exportTemplates(options);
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
		`Exported ${exported.length} templates to ${options.out} with ${errors} errors.`,
	);
	return errors > 0 ? 1 : 0;
};

try {
	process.exitCode = await run(parseCommand(process.argv.slice(2)));
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
