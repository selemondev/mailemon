# Check emails in unit tests

> Test rendered Svelte email templates with custom props and check() diagnostics in Vitest.

`mailemon check` evaluates each template with its exported `previewProps`. To test conditional branches and custom prop values, render the template in a unit test and inspect diagnostics with `check()` from `mailemon/check`.

## Test rendered output and diagnostics

Load `mailemon()` and `@sveltejs/vite-plugin-svelte` (or `sveltekit()`) in `vite.config.ts` so Vitest compiles `.svelte` email imports. Import `render` from `mailemon` and `check` from `mailemon/check`:

<!-- tests/welcome.test.ts -->
```ts
import { expect, test } from "vitest";
import { render } from "mailemon";
import { check } from "mailemon/check";
import Welcome from "../src/lib/emails/welcome.svelte";

test("welcome email renders without errors", async () => {
	const result = await render(Welcome, {
		props: { name: "Ada", startUrl: "https://example.com/start" },
		plainText: true,
	});

	const diagnostics = [...result.diagnostics, ...check(result.html)];
	const errors = diagnostics.filter((item) => item.severity === "error");

	expect(errors).toEqual([]);
	expect(result.size.bytes).toBeLessThanOrEqual(102_400);
	expect(result.text).toContain("Welcome, Ada");
});
```

This test checks three conditions:

- Zero `error` diagnostics appear across render-time and `check()` rules.
- Rendered HTML stays within Gmail's `102,400`-byte clip threshold.
- Plain-text output contains the expected greeting.

## Next steps

- [Run email checks in CI](/testing/check-in-ci): Automate checks for every template in CI.
- [Check API reference](/reference/check-api): Review every diagnostic rule, severity, and threshold.
