# Run email checks in CI

> Check Svelte email templates in continuous integration with mailemon check.

`mailemon check` renders every template in a folder with its exported `previewProps` and merges render-time diagnostics with `check(html)` diagnostics. The command exits with code `1` when any template fails to render or triggers an `error` diagnostic.

### Add a package script

Add a `check:emails` script to `package.json` pointing `--dir` at the template folder:

<!-- package.json -->
```json
{
	"scripts": {
		"check:emails": "mailemon check --dir src/lib/emails"
	}
}
```

Test the script locally:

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

`mailemon check` skips files and folders starting with `_`. When every template passes or emits warnings only, the command exits with code `0`.

### Add a CI workflow step

Add a GitHub Actions step after dependency installation:

<!-- .github/workflows/ci.yml (npm) -->
```yaml
- name: Check email templates
  run: npx mailemon check --dir src/lib/emails
```

<!-- .github/workflows/ci.yml (pnpm) -->
```yaml
- name: Check email templates
  run: pnpm exec mailemon check --dir src/lib/emails
```

<!-- .github/workflows/ci.yml (yarn) -->
```yaml
- name: Check email templates
  run: yarn mailemon check --dir src/lib/emails
```

<!-- .github/workflows/ci.yml (bun) -->
```yaml
- name: Check email templates
  run: bunx mailemon check --dir src/lib/emails
```

## Next steps

- [Check emails in unit tests](/testing/check-in-tests): Test templates with custom prop combinations in Vitest.
- [CLI reference](/reference/cli): Review all `mailemon check` flags and exit codes.
- [Check API reference](/reference/check-api): Inspect every diagnostic rule, threshold, and severity.
