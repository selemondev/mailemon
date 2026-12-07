import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import type {
	PreviewSettings,
	RenderedTemplate,
	TemplateSource,
} from "../../../packages/mailemon/src/cli/dev/api.ts";
import { startPreviewServer } from "../../../packages/mailemon/src/cli/dev/server.ts";
import type { TypeHover } from "../../preview/src/lib/api.ts";
import { hoverTypes } from "./hover-types.ts";

const dir = fileURLToPath(
	new URL("../../../templates/emails", import.meta.url),
);
const target = new URL("../public/playground/demo/", import.meta.url);

const server = await startPreviewServer({
	dir,
	port: 0,
	colorScheme: "designed",
});

const read = async <Value>(path: string): Promise<Value> => {
	const response = await fetch(`${server.url}${path}`);
	if (!response.ok) throw new Error(`${path} answered ${response.status}.`);
	return response.json();
};

type DemoFile =
	| PreviewSettings
	| RenderedTemplate
	| TemplateSource
	| TypeHover[];

const write = async (path: string, value: DemoFile): Promise<void> => {
	const file = new URL(`${path}.json`, target);
	await mkdir(new URL(".", file), { recursive: true });
	await writeFile(file, JSON.stringify(value));
};

try {
	const settings = await read<PreviewSettings>("/api/settings");
	await write("settings", { ...settings, dir: "emails", appVersion: "demo" });
	for (const template of settings.templates) {
		const query = `?template=${encodeURIComponent(template)}`;
		await write(
			`render/${template}`,
			await read<RenderedTemplate>(`/api/render${query}`),
		);
		await write(
			`source/${template}`,
			await read<TemplateSource>(`/api/source${query}`),
		);
		await write(`types/${template}`, hoverTypes(`${dir}/${template}`));
	}
	console.log(
		`Wrote ${settings.templates.length} templates to public/playground/demo.`,
	);
} finally {
	await server.close();
}
