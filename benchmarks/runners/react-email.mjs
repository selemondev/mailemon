import { measure, PROPS, report } from "./measure.mjs";

const started = performance.now();
const { createElement } = await import("react");
const { render } = await import("react-email");
const emails = await import("../emails/react/emails.mjs");
const name = process.argv[2];
const email = createElement(emails[name], PROPS[name]);
await render(email);
const coldMs = performance.now() - started;
report({ ...(await measure(() => render(email), 500)), coldMs });
