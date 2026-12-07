import { defineConfig } from "oxlint";

export default defineConfig({
	ignorePatterns: [
		"**/dist/**",
		"**/coverage/**",
		"**/build/**",
		"**/.svelte-kit/**",
		"**/.turbo/**",
		"**/.cache/**",
		"tools/oxlint/anti-slop/**",
		"apps/site/public/playground/**",
	],
	jsPlugins: [
		{ name: "anti-slop", specifier: "./tools/oxlint/anti-slop/index.ts" },
	],
	rules: {
		"anti-slop/no-array-filter-map": "error",
		"anti-slop/no-reduce-accumulator-copy": "error",
		"anti-slop/no-chained-type-assertions": "warn",
		"anti-slop/no-conditional-empty-object-spread": "warn",
		"anti-slop/no-known-value-widening": "warn",
		"anti-slop/no-module-mocking": "error",
		"anti-slop/no-object-parameters": "error",
		"anti-slop/no-reflect-apply": "error",
		"anti-slop/no-reflect-get": "error",
		"anti-slop/no-runtime-typeof": "warn",
		"anti-slop/no-shape-in-symbol-names": "error",
		"anti-slop/no-unknown-parameters": "warn",
		"anti-slop/no-unknown-returns": "warn",
		"anti-slop/no-unknown-type-aliases": "error",
		"anti-slop/no-unsafe-dictionary-type": "warn",
		"anti-slop/no-widen-then-assert": "error",
		"anti-slop/require-safety-comment-for-type-assertion": "warn",

		"typescript/consistent-type-imports": [
			"error",
			{ fixStyle: "separate-type-imports" },
		],
		"unicorn/prefer-node-protocol": "error",
		"eslint/prefer-const": "error",

		"eslint/no-dupe-keys": "error",
		"typescript/ban-ts-comment": "error",
		"eslint/no-debugger": "error",

		"unicorn/prefer-date-now": "error",
		"unicorn/no-useless-switch-case": "error",
		"typescript/no-unnecessary-type-constraint": "error",

		"typescript/no-unused-vars": "warn",
	},
	overrides: [
		{
			files: ["packages/**/src/**/*.ts", "packages/**/src/**/*.svelte"],
			plugins: ["eslint", "typescript"],
			rules: {
				"eslint/no-restricted-globals": [
					"error",
					{
						Buffer: "Buffer is deprecated. Use `Uint8Array` instead.",
					},
				],
				"typescript/no-restricted-types": [
					"error",
					{
						types: {
							Buffer: {
								message: "Buffer is deprecated. Use `Uint8Array` instead.",
							},
						},
					},
				],
			},
		},
		{
			files: ["**/*.test.ts", "**/*.spec.ts", "**/tests/**", "**/__tests__/**"],
			rules: {
				"eslint/no-restricted-globals": "off",
				"typescript/no-restricted-types": "off",
				"typescript/no-unused-vars": "off",
				"eslint/no-restricted-imports": [
					"error",
					{
						paths: [
							{
								name: "node:test",
								message:
									"bun test registers zero tests from node:test files. Import describe/it/beforeAll/afterAll from bun:test.",
							},
						],
					},
				],
			},
		},
		{
			files: ["tools/oxlint/**/*.test.ts"],
			rules: {
				"eslint/no-restricted-imports": "off",
			},
		},
	],
});
