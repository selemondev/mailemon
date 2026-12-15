import { afterAll, describe, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { createServer } from "vite";
import type { ViteDevServer } from "vite";

import { openTemplateFolder } from "../../src/cli/templates.ts";
import { mailemon } from "../../src/vite/index.ts";
import type { MailemonPluginOptions } from "../../src/vite/index.ts";

const SOURCE = join(import.meta.dir, "../../src/index.ts");

const TEMPLATE = `<script module lang="ts">
	export const previewProps = { name: "Ada" };
</script>

<script lang="ts">
	import { Body, Text } from ${JSON.stringify(SOURCE)};

	let { name }: { name: string } = $props();
</script>

<Body label="Welcome">
	<Text>Hi {name}</Text>
	<p class="note">Styled</p>
</Body>

<style>
	.note {
		color: #123456;
	}
</style>
`;

const work = await mkdtemp(join(import.meta.dir, ".work-"));
const servers: ViteDevServer[] = [];

const start = async (
	folder: string,
	options: MailemonPluginOptions = {},
): Promise<string> =>
	(await startServer(folder, options)).resolvedUrls?.local[0] ?? "";

const startServer = async (
	folder: string,
	options: MailemonPluginOptions = {},
): Promise<ViteDevServer> => {
	const root = join(work, folder);
	await mkdir(join(root, options.emails ?? "src/lib/emails"), {
		recursive: true,
	});
	await writeFile(
		join(root, options.emails ?? "src/lib/emails", "welcome.svelte"),
		TEMPLATE,
	);
	const server = await createServer({
		root,
		configFile: false,
		logLevel: "silent",
		server: { port: 0, host: "localhost" },
		plugins: [
			mailemon(options),
			svelte({
				configFile: false,
				compilerOptions: { experimental: { async: true } },
			}),
		],
	});
	servers.push(server);
	await server.listen();
	return server;
};

afterAll(async () => {
	await Promise.all(servers.map((server) => server.close()));
	await rm(work, { recursive: true, force: true });
});

describe("mailemon() in vite dev", () => {
	it("serves the preview API at /__mailemon and renders templates with their styles", async () => {
		const url = await start("app");
		const settings = await (
			await fetch(new URL("__mailemon/api/settings", url))
		).json();
		expect(settings.templates).toEqual(["welcome.svelte"]);
		const rendered = await (
			await fetch(new URL("__mailemon/api/render?template=welcome.svelte", url))
		).json();
		if (rendered.error !== undefined)
			console.log(
				rendered.error.message,
				(rendered.error.stack ?? "").slice(0, 900),
			);
		expect(rendered.html).toContain("Hi Ada");
		expect(rendered.html).toMatch(
			/<p class="note" style="color: #123456;">Styled<\/p>|<p style="color: #123456;"[^>]*>Styled<\/p>/,
		);
		expect(rendered.text).toContain("Hi Ada");
	});

	it("matches the CLI output when Vite hot reload and dark styles are active", async () => {
		const url = await start("scoping");
		const dir = join(work, "scoping/src/lib/emails");
		await writeFile(
			join(dir, "themed.svelte"),
			`<script>import { Body } from ${JSON.stringify(SOURCE)};</script>
			<Body><div>Intro</div><p class="note">Styled</p></Body>
			<style>
				@media (prefers-color-scheme: dark) {
					:global(:root) { --mailemon-background: #101010; }
					.note { color: #fefefe; }
				}
			</style>`,
		);
		const folder = await openTemplateFolder(dir);
		try {
			const exported = await folder.render("themed.svelte", {
				plainText: true,
			});
			const preview = await (
				await fetch(
					new URL("__mailemon/api/render?template=themed.svelte", url),
				)
			).json();
			expect(preview.html).toContain("prefers-color-scheme:dark");
			expect(preview.html).toBe(exported.html);
			expect(preview.bytes).toBe(exported.size.bytes);
		} finally {
			await folder.close();
		}
	});

	it("adds the trailing slash so the preview app loads its files", async () => {
		const url = await start("slash");
		const response = await fetch(
			new URL("__mailemon?template=welcome.svelte", url),
			{ redirect: "manual" },
		);
		expect(response.status).toBe(308);
		expect(response.headers.get("location")).toBe(
			"/__mailemon/?template=welcome.svelte",
		);
	});

	it("lists the API routes when a route does not exist", async () => {
		const url = await start("routes");
		const response = await fetch(new URL("__mailemon/api/nope", url));
		expect(response.status).toBe(404);
		expect((await response.json()).error.message).toContain(
			"GET api/render?template=",
		);
	});

	it("treats a custom emails folder as email templates", async () => {
		const url = await start("custom", { emails: "mail" });
		const rendered = await (
			await fetch(new URL("__mailemon/api/render?template=welcome.svelte", url))
		).json();
		expect(rendered.html).toContain("color: #123456");
	});

	it("leaves the dev server alone when the preview is off", async () => {
		const url = await start("off", { preview: false });
		const response = await fetch(new URL("__mailemon/api/settings", url));
		expect(response.headers.get("content-type") ?? "").not.toContain(
			"application/json",
		);
	});

	it("keeps serving the preview after the dev server restarts", async () => {
		const server = await startServer("restart");
		await server.restart();
		const url = server.resolvedUrls?.local[0] ?? "";
		const settings = await (
			await fetch(new URL("__mailemon/api/settings", url))
		).json();
		expect(settings.templates).toEqual(["welcome.svelte"]);
	});
});
