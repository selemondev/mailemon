# Run email checks in CI

> Fail a build when a template has Gmail clipping, broken CSS, accessibility errors, contrast failures or unsupported email features.

`mailemon check` renders every template in a folder and lists its problems. Run it in CI so that a broken email stops the build.

## 1. Add a check script

Add a script to your `package.json`:

<!-- package.json -->
```json
{
	"scripts": {
		"check:emails": "mailemon check --dir src/lib/emails"
	}
}
```

Run the script on your computer first:

<!-- npm -->
```bash
npm run check:emails
```

<!-- pnpm -->
```bash
pnpm run check:emails
```

<!-- yarn -->
```bash
yarn check:emails
```

<!-- bun -->
```bash
bun run check:emails
```

`mailemon check` renders every `.svelte` template in the folder. It skips files that start with `_`. It combines the render diagnostics with the `check(html)` diagnostics. It exits with code `1` when a template does not render or has an `error` diagnostic. Warnings do not change the exit code.

## 2. Add a GitHub Actions step

Add a step after the step that installs your dependencies:

```yaml title=".github/workflows/ci.yml" tab="npm"
- name: Check email templates
  run: npx mailemon check --dir src/lib/emails
```

```yaml title=".github/workflows/ci.yml" tab="pnpm"
- name: Check email templates
  run: pnpm exec mailemon check --dir src/lib/emails
```

```yaml title=".github/workflows/ci.yml" tab="yarn"
- name: Check email templates
  run: yarn mailemon check --dir src/lib/emails
```

```yaml title=".github/workflows/ci.yml" tab="bun"
- name: Check email templates
  run: bunx mailemon check --dir src/lib/emails
```

## Related

- [Check emails in unit tests](/testing/check-in-tests) to test a template with specific props.
- [CLI reference](/reference/cli) for every `mailemon check` flag.
- [Check API reference](/reference/check-api) for every diagnostic rule, threshold and severity.
