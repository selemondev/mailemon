import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { parse } from "svelte/compiler";
import type { AST } from "svelte/compiler";

type PropDefault = string | number | boolean | null | undefined;

export type PropPath = string[];

export interface TemplateSlot {
	path: PropPath;
	usedInAttribute: boolean;
}

export interface TemplatePlan {
	slots: TemplateSlot[];
	defaults: Record<string, PropDefault>;
	conditions: string[];
	dependencies: string[];
}

type Program = AST.Script["content"];
type Expression = AST.ExpressionTag["expression"];
type FragmentNode = AST.Fragment["nodes"][number];
type ValuePart = string | PropPath;

interface Binding {
	code: string;
	parts: ValuePart[] | null;
}

interface ComponentScope {
	file: string;
	bindings: Map<string, Binding>;
	library: Set<string>;
	partials: Map<string, string>;
	depth: number;
}

interface AnalysisState {
	slots: Map<string, TemplateSlot>;
	conditions: string[];
	dependencies: Set<string>;
}

const LIBRARY_PACKAGE = "mailemon";

const MAX_PARTIAL_DEPTH = 8;

const VALUES = "$$values";

const ELEMENT_ATTRIBUTES = new Set([
	"href",
	"src",
	"alt",
	"title",
	"target",
	"rel",
	"name",
]);

const COMPONENT_ATTRIBUTES = new Map([
	["Body", new Set(["label"])],
	["Button", new Set(["href"])],
	["Link", new Set(["href"])],
	["Img", new Set(["src", "alt"])],
]);

const TEXT_TRANSFORMING_COMPONENTS = new Set([
	"Markdown",
	"Raw",
	"CodeBlock",
	"Preview",
]);

const TYPE_ONLY_STATEMENTS = new Set([
	"TSInterfaceDeclaration",
	"TSTypeAliasDeclaration",
]);

const CONDITION_BINARY_OPERATORS = new Set([
	"===",
	"!==",
	"==",
	"!=",
	"<",
	"<=",
	">",
	">=",
	"+",
	"-",
	"*",
	"/",
	"%",
]);

const CONDITION_UNARY_OPERATORS = new Set(["!", "-", "+", "typeof"]);

const SVELTE_FILE = /\.svelte$/;

class NotCompilable extends Error {}

const literalValueOf = (node: Expression): PropDefault => {
	if (node.type === "Literal" && !("regex" in node) && !("bigint" in node))
		return node.value;
	if (node.type === "TemplateLiteral" && node.expressions.length === 0)
		return node.quasis[0]?.value.cooked ?? "";
	throw new NotCompilable();
};

const isPropsCall = (node: Expression | null | undefined): boolean =>
	node?.type === "CallExpression" &&
	node.callee.type === "Identifier" &&
	node.callee.name === "$props" &&
	node.arguments.length === 0;

interface DeclaredProps {
	names: string[];
	defaults: Map<string, PropDefault>;
}

const readScript = (
	program: Program | undefined,
	file: string,
	library: Set<string>,
	partials: Map<string, string>,
): DeclaredProps => {
	const declared: DeclaredProps = { names: [], defaults: new Map() };
	let hasProps = false;
	for (const statement of program?.body ?? []) {
		if (statement.type === "ImportDeclaration") {
			const source = statement.source.value;
			for (const specifier of statement.specifiers) {
				if (source === LIBRARY_PACKAGE && specifier.type === "ImportSpecifier")
					library.add(specifier.local.name);
				if (
					SVELTE_FILE.test(String(source)) &&
					specifier.type === "ImportDefaultSpecifier"
				)
					partials.set(
						specifier.local.name,
						resolve(dirname(file), String(source)),
					);
			}
			continue;
		}
		if (TYPE_ONLY_STATEMENTS.has(statement.type)) continue;
		if (statement.type !== "VariableDeclaration" || hasProps)
			throw new NotCompilable();
		const [declaration] = statement.declarations;
		if (
			statement.declarations.length !== 1 ||
			declaration === undefined ||
			!isPropsCall(declaration.init) ||
			declaration.id.type !== "ObjectPattern"
		)
			throw new NotCompilable();
		hasProps = true;
		for (const property of declaration.id.properties) {
			if (
				property.type !== "Property" ||
				property.computed ||
				property.key.type !== "Identifier"
			)
				throw new NotCompilable();
			const name = property.key.name;
			const { value } = property;
			declared.names.push(name);
			if (value.type === "Identifier" && value.name === name) continue;
			if (
				value.type !== "AssignmentPattern" ||
				value.left.type !== "Identifier" ||
				value.left.name !== name
			)
				throw new NotCompilable();
			declared.defaults.set(name, literalValueOf(value.right));
		}
	}
	return declared;
};

const partsOf = (
	expression: Expression,
	scope: ComponentScope,
): ValuePart[] => {
	switch (expression.type) {
		case "Literal": {
			const value = literalValueOf(expression);
			return [String(value ?? "")];
		}
		case "Identifier": {
			const parts = scope.bindings.get(expression.name)?.parts;
			if (parts === undefined || parts === null) throw new NotCompilable();
			return parts;
		}
		case "MemberExpression": {
			if (
				expression.computed ||
				expression.optional ||
				expression.property.type !== "Identifier" ||
				expression.object.type === "Super"
			)
				throw new NotCompilable();
			const objectParts = partsOf(expression.object, scope);
			const [path] = objectParts;
			if (objectParts.length !== 1 || !Array.isArray(path))
				throw new NotCompilable();
			return [[...path, expression.property.name]];
		}
		case "TemplateLiteral":
			return expression.quasis.flatMap((quasi, index) => {
				const embedded = expression.expressions[index];
				return [
					quasi.value.cooked ?? "",
					...(embedded === undefined ? [] : partsOf(embedded, scope)),
				];
			});
		default:
			throw new NotCompilable();
	}
};

const codeOf = (expression: Expression, scope: ComponentScope): string => {
	switch (expression.type) {
		case "Literal":
			return JSON.stringify(literalValueOf(expression)) ?? "undefined";
		case "Identifier": {
			if (expression.name === "undefined") return "undefined";
			const binding = scope.bindings.get(expression.name);
			if (binding === undefined || binding.parts === null)
				throw new NotCompilable();
			return `(${binding.code})`;
		}
		case "MemberExpression": {
			if (
				expression.computed ||
				expression.property.type !== "Identifier" ||
				expression.object.type === "Super"
			)
				throw new NotCompilable();
			const access = expression.optional ? "?." : ".";
			return `${codeOf(expression.object, scope)}${access}${expression.property.name}`;
		}
		case "TemplateLiteral":
			return `(${expression.quasis
				.flatMap((quasi, index) => {
					const embedded = expression.expressions[index];
					return [
						JSON.stringify(quasi.value.cooked ?? ""),
						...(embedded === undefined
							? []
							: [`String(${codeOf(embedded, scope)})`]),
					];
				})
				.join(" + ")})`;
		case "UnaryExpression":
			if (!CONDITION_UNARY_OPERATORS.has(expression.operator))
				throw new NotCompilable();
			return `(${expression.operator} ${codeOf(expression.argument, scope)})`;
		case "BinaryExpression":
			if (
				!CONDITION_BINARY_OPERATORS.has(expression.operator) ||
				expression.left.type === "PrivateIdentifier"
			)
				throw new NotCompilable();
			return `(${codeOf(expression.left, scope)} ${expression.operator} ${codeOf(expression.right, scope)})`;
		case "LogicalExpression":
			return `(${codeOf(expression.left, scope)} ${expression.operator} ${codeOf(expression.right, scope)})`;
		case "ConditionalExpression":
			return `(${codeOf(expression.test, scope)} ? ${codeOf(expression.consequent, scope)} : ${codeOf(expression.alternate, scope)})`;
		default:
			throw new NotCompilable();
	}
};

const bindingOf = (expression: Expression, scope: ComponentScope): Binding => ({
	code: codeOf(expression, scope),
	parts: partsOf(expression, scope),
});

const addSlots = (
	parts: ValuePart[],
	usedInAttribute: boolean,
	state: AnalysisState,
): void => {
	for (const part of parts) {
		if (!Array.isArray(part)) continue;
		const key = JSON.stringify(part);
		const known = state.slots.get(key);
		state.slots.set(key, {
			path: part,
			usedInAttribute: usedInAttribute || (known?.usedInAttribute ?? false),
		});
	}
};

const attributeValueParts = (
	value: AST.Attribute["value"],
	scope: ComponentScope,
): ValuePart[] | null => {
	if (value === true) return null;
	const valueParts = Array.isArray(value) ? value : [value];
	return valueParts.flatMap((valuePart) =>
		valuePart.type === "Text"
			? [valuePart.data]
			: partsOf(valuePart.expression, scope),
	);
};

const isStatic = (parts: ValuePart[] | null): boolean =>
	parts === null || parts.every((part) => !Array.isArray(part));

const acceptsDynamicValue = (node: FragmentNode, name: string): boolean => {
	if (node.type === "Component")
		return COMPONENT_ATTRIBUTES.get(node.name)?.has(name) ?? false;
	return (
		node.type === "RegularElement" &&
		(ELEMENT_ATTRIBUTES.has(name) || name.startsWith("aria-"))
	);
};

const attributesOf = (
	node: AST.RegularElement | AST.TitleElement | AST.SvelteHead | AST.Component,
): AST.Attribute[] =>
	node.attributes.map((attribute) => {
		if (attribute.type !== "Attribute") throw new NotCompilable();
		return attribute;
	});

const analyzePartial = (
	node: AST.Component,
	file: string,
	parent: ComponentScope,
	state: AnalysisState,
): void => {
	if (parent.depth >= MAX_PARTIAL_DEPTH) throw new NotCompilable();
	state.dependencies.add(file);
	const ast = parse(readFileSync(file, "utf8"), { modern: true });
	const library = new Set<string>();
	const partials = new Map<string, string>();
	const declared = readScript(ast.instance?.content, file, library, partials);
	const passed = new Map(
		attributesOf(node).map((attribute) => [attribute.name, attribute]),
	);
	const bindings = new Map<string, Binding>();
	for (const name of declared.names) {
		const attribute = passed.get(name);
		if (name === "children" && attribute === undefined) {
			bindings.set(name, { code: "undefined", parts: null });
			continue;
		}
		if (attribute === undefined) {
			const fallback = declared.defaults.get(name);
			bindings.set(name, {
				code: JSON.stringify(fallback) ?? "undefined",
				parts: [String(fallback ?? "")],
			});
			continue;
		}
		if (attribute.value === true || Array.isArray(attribute.value)) {
			const parts = attributeValueParts(attribute.value, parent) ?? ["true"];
			const code = parts
				.map((part) =>
					Array.isArray(part)
						? `String(${VALUES}${part.map((key) => `[${JSON.stringify(key)}]`).join("")})`
						: JSON.stringify(part),
				)
				.join(" + ");
			bindings.set(name, { code: code === "" ? '""' : code, parts });
			continue;
		}
		bindings.set(name, bindingOf(attribute.value.expression, parent));
	}
	for (const name of passed.keys())
		if (!bindings.has(name)) throw new NotCompilable();
	const scope: ComponentScope = {
		file,
		bindings,
		library,
		partials,
		depth: parent.depth + 1,
	};
	analyzeNodes(ast.fragment.nodes, scope, state, false);
};

const analyzeNodes = (
	nodes: FragmentNode[],
	scope: ComponentScope,
	state: AnalysisState,
	insideTextTransform: boolean,
): void => {
	for (const node of nodes) {
		switch (node.type) {
			case "Text":
			case "Comment":
				continue;
			case "ExpressionTag": {
				const parts = partsOf(node.expression, scope);
				if (insideTextTransform && !isStatic(parts)) throw new NotCompilable();
				addSlots(parts, false, state);
				continue;
			}
			case "IfBlock":
				state.conditions.push(codeOf(node.test, scope));
				analyzeNodes(node.consequent.nodes, scope, state, insideTextTransform);
				analyzeNodes(
					node.alternate?.nodes ?? [],
					scope,
					state,
					insideTextTransform,
				);
				continue;
			case "RenderTag": {
				const call = node.expression;
				if (
					call.type !== "CallExpression" ||
					call.callee.type !== "Identifier" ||
					call.arguments.length !== 0 ||
					scope.bindings.get(call.callee.name)?.parts !== null
				)
					throw new NotCompilable();
				continue;
			}
			case "Component": {
				const partial = scope.partials.get(node.name);
				if (partial !== undefined) {
					analyzeNodes(node.fragment.nodes, scope, state, insideTextTransform);
					analyzePartial(node, partial, scope, state);
					continue;
				}
				if (!scope.library.has(node.name)) throw new NotCompilable();
				analyzeElement(
					node,
					scope,
					state,
					insideTextTransform || TEXT_TRANSFORMING_COMPONENTS.has(node.name),
				);
				continue;
			}
			case "RegularElement":
			case "TitleElement":
			case "SvelteHead":
				analyzeElement(node, scope, state, insideTextTransform);
				continue;
			default:
				throw new NotCompilable();
		}
	}
};

const analyzeElement = (
	node: AST.RegularElement | AST.TitleElement | AST.SvelteHead | AST.Component,
	scope: ComponentScope,
	state: AnalysisState,
	insideTextTransform: boolean,
): void => {
	for (const attribute of attributesOf(node)) {
		const parts = attributeValueParts(attribute.value, scope);
		if (isStatic(parts)) continue;
		if (!acceptsDynamicValue(node, attribute.name) || parts === null)
			throw new NotCompilable();
		addSlots(parts, true, state);
	}
	analyzeNodes(node.fragment.nodes, scope, state, insideTextTransform);
};

export const analyzeTemplate = (
	source: string,
	file: string,
): TemplatePlan | null => {
	try {
		const ast = parse(source, { modern: true });
		const library = new Set<string>();
		const partials = new Map<string, string>();
		const declared = readScript(ast.instance?.content, file, library, partials);
		const bindings = new Map<string, Binding>(
			declared.names.map((name) => [
				name,
				{
					code: `${VALUES}[${JSON.stringify(name)}]`,
					parts: name === "children" ? null : [[name]],
				},
			]),
		);
		const state: AnalysisState = {
			slots: new Map(),
			conditions: [],
			dependencies: new Set(),
		};
		analyzeNodes(
			ast.fragment.nodes,
			{ file, bindings, library, partials, depth: 0 },
			state,
			false,
		);
		return {
			slots: [...state.slots.values()],
			defaults: Object.fromEntries(declared.defaults),
			conditions: state.conditions,
			dependencies: [...state.dependencies],
		};
	} catch (error) {
		if (error instanceof NotCompilable) return null;
		throw error;
	}
};
