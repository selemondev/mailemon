import { mkdir, readFile, writeFile } from "node:fs/promises";

const source = new URL("../../../templates/out/receipt.html", import.meta.url);
const target = new URL("../public/emails/", import.meta.url);
const html = await readFile(source, "utf8");
const query = "@media (prefers-color-scheme:dark)";

if (!html.includes(query))
	throw new Error(`receipt.html has no ${query} block.`);

await mkdir(target, { recursive: true });
await writeFile(
	new URL("receipt-light.html", target),
	html.replaceAll(query, "@media not all"),
);
await writeFile(
	new URL("receipt-dark.html", target),
	html.replaceAll(query, "@media all"),
);
