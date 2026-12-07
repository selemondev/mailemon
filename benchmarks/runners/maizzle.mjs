import { fileURLToPath } from "node:url";

import { measure, PROPS, report } from "./measure.mjs";

const started = performance.now();
const { createMaizzle } = await import("@maizzle/framework");
const root = fileURLToPath(new URL("..", import.meta.url));
const maizzle = await createMaizzle({ root });
const name = process.argv[2];
const file = fileURLToPath(
	new URL(`../emails/maizzle/${name}.vue`, import.meta.url),
);
const renderEmail = async () =>
	(await maizzle.render(file, { props: PROPS[name] })).html;
await renderEmail();
const coldMs = performance.now() - started;
report({ ...(await measure(renderEmail, 30)), coldMs });
await maizzle.close();
