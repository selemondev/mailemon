# Check emails in unit tests

> Render a template with specific props in a unit test and fail the test on email errors.

`mailemon check` tests each template with its preview props. To test other props, render the template in a unit test and call `check()` from `mailemon/check`.

## Assert diagnostics in a test

Import `render` from `mailemon` and `check` from `mailemon/check`:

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
	const errors = diagnostics.filter((d) => d.severity === "error");

	expect(errors).toEqual([]);
	expect(result.size.bytes).toBeLessThan(102_400);
	expect(result.text).toContain("Welcome, Ada");
});
```

The test fails when:

- a diagnostic has the `error` severity.
- the email is 102,400 bytes or larger, which is where Gmail clips messages.
- the plain-text version does not contain the greeting.

## Related

- [Run email checks in CI](/testing/check-in-ci) to check every template on each build.
- [Check API reference](/reference/check-api) for every diagnostic rule, threshold and severity.
