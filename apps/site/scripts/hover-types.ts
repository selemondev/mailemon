import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

import { originalPositionFor, TraceMap } from "@jridgewell/trace-mapping";
import { VERSION } from "svelte/compiler";
import { svelte2tsx } from "svelte2tsx";
import type { SvelteCompiledToTsx } from "svelte2tsx";
import ts from "typescript";

import type { TypeHover } from "../../preview/src/lib/api.ts";

const require = createRequire(import.meta.url);
const SHIMS = [
	"svelte2tsx/svelte-shims-v4.d.ts",
	"svelte2tsx/svelte-jsx-v4.d.ts",
].map((path) => require.resolve(path));
const MAILEMON = resolve(
	dirname(require.resolve("../../../packages/mailemon/package.json")),
	"src/index.ts",
);
const VIRTUAL = ".tsx";

const options: ts.CompilerOptions = {
	target: ts.ScriptTarget.ESNext,
	module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler,
	jsx: ts.JsxEmit.Preserve,
	strict: true,
	noEmit: true,
	allowImportingTsExtensions: true,
	skipLibCheck: true,
	types: [],
	lib: ["lib.esnext.d.ts", "lib.dom.d.ts"],
};

const isSvelte = (file: string): boolean => file.endsWith(`.svelte${VIRTUAL}`);

const converted = new Map<string, SvelteCompiledToTsx>();

const convert = (file: string): SvelteCompiledToTsx => {
	const cached = converted.get(file);
	if (cached !== undefined) return cached;
	const source = readFileSync(file.slice(0, -VIRTUAL.length), "utf8");
	const result = svelte2tsx(source, {
		filename: file,
		isTsFile: true,
		mode: "ts",
		version: VERSION,
	});
	converted.set(file, result);
	return result;
};

const resolveModule = (
	name: string,
	containing: string,
): ts.ResolvedModuleFull | undefined => {
	if (name === "mailemon")
		return { resolvedFileName: MAILEMON, extension: ts.Extension.Ts };
	if (name.endsWith(".svelte")) {
		return {
			resolvedFileName: resolve(dirname(containing), name) + VIRTUAL,
			extension: ts.Extension.Tsx,
		};
	}
	return ts.resolveModuleName(name, containing, options, ts.sys).resolvedModule;
};

export const hoverTypes = (template: string): TypeHover[] => {
	const root = template + VIRTUAL;
	const host: ts.LanguageServiceHost = {
		getCompilationSettings: () => options,
		getScriptFileNames: () => [root, ...SHIMS],
		getScriptVersion: () => "1",
		getScriptSnapshot: (file) => {
			if (isSvelte(file))
				return ts.ScriptSnapshot.fromString(convert(file).code);
			const text = ts.sys.readFile(file);
			return text === undefined
				? undefined
				: ts.ScriptSnapshot.fromString(text);
		},
		getCurrentDirectory: () => dirname(template),
		getDefaultLibFileName: ts.getDefaultLibFilePath,
		fileExists: (file) =>
			isSvelte(file)
				? ts.sys.fileExists(file.slice(0, -VIRTUAL.length))
				: ts.sys.fileExists(file),
		readFile: ts.sys.readFile,
		resolveModuleNameLiterals: (literals, containing) =>
			literals.map((literal) => ({
				resolvedModule: resolveModule(literal.text, containing),
			})),
	};
	const service = ts.createLanguageService(host);
	const generated = service.getProgram()?.getSourceFile(root);
	if (generated === undefined) throw new Error(`Cannot load ${template}.`);
	const original = readFileSync(template, "utf8");
	const lineStarts = [0];
	for (let index = 0; index < original.length; index++)
		if (original[index] === "\n") lineStarts.push(index + 1);
	const map = new TraceMap({ ...convert(root).map, version: 3 });
	const hovers = new Map<number, TypeHover>();

	const visit = (node: ts.Node): void => {
		if (ts.isIdentifier(node)) {
			const start = node.getStart(generated);
			const { line, character } =
				generated.getLineAndCharacterOfPosition(start);
			const mapped = originalPositionFor(map, {
				line: line + 1,
				column: character,
			});
			if (mapped.line !== null && mapped.column !== null) {
				const from = (lineStarts[mapped.line - 1] ?? 0) + mapped.column;
				const name = node.text;
				if (
					!hovers.has(from) &&
					original.slice(from, from + name.length) === name
				) {
					const info = service.getQuickInfoAtPosition(root, start);
					const text =
						info === undefined
							? ""
							: ts.displayPartsToString(info.displayParts);
					if (text !== "" && !text.includes("__sveltets")) {
						hovers.set(from, {
							from,
							to: from + name.length,
							text,
							doc: ts.displayPartsToString(info?.documentation),
						});
					}
				}
			}
		}
		ts.forEachChild(node, visit);
	};
	visit(generated);
	return [...hovers.values()].sort((a, b) => a.from - b.from);
};
