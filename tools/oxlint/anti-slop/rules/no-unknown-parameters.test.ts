import { RuleTester } from "oxlint/plugins-dev";

import { noUnknownParametersRule } from "./no-unknown-parameters.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
const error = { messageId: "unknownParameter" };

tester.run("anti-slop/no-unknown-parameters", noUnknownParametersRule, {
	valid: [
		"function enrich(cause: unknown): void {}",
		"function enrich(cause: Error | unknown): void {}",
		"function isString(value: unknown): value is string { return true; }",
		"const isString = (value: unknown): value is string => true;",
		"function assertString(value: unknown): asserts value is string {}",
		"type Guard = (value: unknown) => value is string;",
		"declare function isString(value: unknown): value is string;",
		"type Guards = { isString(value: unknown): value is string };",
		"function parse(value: string | number): void {}",
		"function decode(value: unknown) { return schema.parse(value); }",
		"function decode(value: unknown) { return schema.safeParse(value); }",
		"// STRUCTURAL: deep clone accepts any value.\nfunction clone(value: unknown) { return value; }",
		"// STRUCTURAL: deep clone accepts any value.\nexport const clone = (value: unknown) => value;",
	],
	invalid: [
		{ code: "function parse(value: unknown): void {}", errors: [error] },
		{ code: "function parse(value: string | unknown): void {}", errors: [error] },
		{
			code: "function parse(value: string | (number | unknown)): void {}",
			errors: [error],
		},
		{
			code: "function isString(value: unknown, context: unknown): value is string { return true; }",
			errors: [{ ...error, data: { parameter: "context" } }],
		},
		{
			code: "export function parse({ value }: unknown = {}): void {}",
			errors: [{ ...error, data: { parameter: "{ value }" } }],
		},
		{
			code: "function decode(value: unknown) { return schema.parse(other); }",
			errors: [{ ...error, data: { parameter: "value" } }],
		},
		{
			code: "// STRUCTURAL:\nfunction clone(value: unknown) { return value; }",
			errors: [error],
		},
		{
			code: "function clone(value: unknown) { return value; }\n// STRUCTURAL: deep clone accepts any value.",
			errors: [error],
		},
	],
});
