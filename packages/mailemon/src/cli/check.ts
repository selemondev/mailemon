import { check } from "../check/check.js";
import { listClients } from "../check/clients.js";
import { CLIENT_IDS } from "../core/types.js";
import type {
	ClientId,
	ColorSchemeMode,
	Diagnostic,
	RenderResult,
} from "../core/types.js";
import { openTemplateFolder } from "./templates.js";

export type CheckedTemplate =
	| {
			template: string;
			status: "rendered";
			diagnostics: readonly Diagnostic[];
	  }
	| { template: string; status: "failed"; error: string };

export interface CheckSummary {
	templates: readonly CheckedTemplate[];
	errors: number;
	warnings: number;
}

export const diagnose = (result: RenderResult): Diagnostic[] => {
	const seen = new Set<string>();
	return [...result.diagnostics, ...check(result.html)].filter((diagnostic) => {
		const key = `${diagnostic.rule}\n${diagnostic.message}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
};

export const describeClients = (clients: readonly ClientId[]): string =>
	clients.length === CLIENT_IDS.length ? "every client" : listClients(clients);

export const checkTemplates = async (
	dir: string,
	colorScheme: ColorSchemeMode,
): Promise<CheckSummary> => {
	const folder = await openTemplateFolder(dir);
	try {
		const templates: CheckedTemplate[] = [];
		for (const template of await folder.list()) {
			try {
				const result = await folder.render(template, { colorScheme });
				templates.push({
					template,
					status: "rendered",
					diagnostics: diagnose(result),
				});
			} catch (error) {
				templates.push({
					template,
					status: "failed",
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}
		let errors = 0;
		let warnings = 0;
		for (const checked of templates) {
			if (checked.status === "failed") {
				errors += 1;
				continue;
			}
			for (const diagnostic of checked.diagnostics) {
				if (diagnostic.severity === "error") errors += 1;
				else warnings += 1;
			}
		}
		return { templates, errors, warnings };
	} finally {
		await folder.close();
	}
};

const plural = (count: number, noun: string): string =>
	`${count} ${noun}${count === 1 ? "" : "s"}`;

export const formatCheckSummary = (summary: CheckSummary): string => {
	const lines: string[] = [];
	for (const checked of summary.templates) {
		if (checked.status === "failed") {
			lines.push(checked.template, `  error    render  ${checked.error}`);
			continue;
		}
		if (checked.diagnostics.length === 0) {
			lines.push(`${checked.template}  no problems`);
			continue;
		}
		lines.push(checked.template);
		for (const diagnostic of checked.diagnostics) {
			lines.push(
				`  ${diagnostic.severity.padEnd(7)}  ${diagnostic.rule}  ${diagnostic.message}`,
			);
			const meta = [
				diagnostic.clients.length === 0
					? ""
					: `Affects ${describeClients(diagnostic.clients)}.`,
				diagnostic.testedAt === null ? "" : `Tested ${diagnostic.testedAt}.`,
			].filter((part) => part !== "");
			if (meta.length > 0) lines.push(`           ${meta.join(" ")}`);
		}
	}
	lines.push(
		`Checked ${plural(summary.templates.length, "template")}: ${plural(summary.errors, "error")}, ${plural(summary.warnings, "warning")}.`,
	);
	return lines.join("\n");
};
