import { parse } from "svelte/compiler";
import type { AST } from "svelte/compiler";

type HoleFallback = string | number | boolean | null | undefined;

export interface TemplateHole {
	name: string;
	fallback: HoleFallback;
}

type Program = AST.Script["content"];
type Expression = AST.ExpressionTag["expression"];
type FragmentNode = AST.Fragment["nodes"][number];

const LIBRARY = "mailemon";

const TEXT_CHANGING_COMPONENTS = new Set([
	"Markdown",
	"Raw",
	"CodeBlock",
	"Preview",
]);

const TYPE_ONLY_STATEMENTS = new Set([
	"TSInterfaceDeclaration",
	"TSTypeAliasDeclaration",
]);

class Ineligible extends Error {}

const isStaticValue = (value: AST.Attribute["value"]): boolean => {
	if (value === true) return true;
	if (Array.isArray(value)) return value.every((part) => part.type === "Text");
	return value.expression.type === "Literal";
};

const literalOf = (node: Expression): HoleFallback => {
	if (node.type === "Literal" && !("regex" in node) && !("bigint" in node))
		return node.value;
	if (node.type === "TemplateLiteral" && node.expressions.length === 0)
		return node.quasis[0]?.value.cooked ?? "";
	throw new Ineligible();
};

const isPropsCall = (node: Expression | null | undefined): boolean =>
	node?.type === "CallExpression" &&
	node.callee.type === "Identifier" &&
	node.callee.name === "$props" &&
	node.arguments.length === 0;

const propsOf = (
	program: Program | undefined,
	components: Set<string>,
): Map<string, TemplateHole> => {
	const holes = new Map<string, TemplateHole>();
	let declared = false;
	for (const statement of program?.body ?? []) {
		if (statement.type === "ImportDeclaration") {
			if (statement.source.value !== LIBRARY) continue;
			for (const specifier of statement.specifiers) {
				if (specifier.type === "ImportSpecifier")
					components.add(specifier.local.name);
			}
			continue;
		}
		if (TYPE_ONLY_STATEMENTS.has(statement.type)) continue;
		if (statement.type !== "VariableDeclaration" || declared)
			throw new Ineligible();
		const [declaration] = statement.declarations;
		if (
			statement.declarations.length !== 1 ||
			declaration === undefined ||
			!isPropsCall(declaration.init) ||
			declaration.id.type !== "ObjectPattern"
		)
			throw new Ineligible();
		declared = true;
		for (const property of declaration.id.properties) {
			if (
				property.type !== "Property" ||
				property.computed ||
				property.key.type !== "Identifier"
			)
				throw new Ineligible();
			const name = property.key.name;
			const { value } = property;
			if (value.type === "Identifier" && value.name === name) {
				holes.set(name, { name, fallback: undefined });
				continue;
			}
			if (
				value.type !== "AssignmentPattern" ||
				value.left.type !== "Identifier" ||
				value.left.name !== name
			)
				throw new Ineligible();
			holes.set(name, { name, fallback: literalOf(value.right) });
		}
	}
	return holes;
};

interface Scope {
	props: Map<string, TemplateHole>;
	components: Set<string>;
	used: Set<string>;
}

const walk = (
	nodes: FragmentNode[],
	scope: Scope,
	changesText: boolean,
): void => {
	for (const node of nodes) {
		switch (node.type) {
			case "Text":
			case "Comment":
				continue;
			case "ExpressionTag": {
				const { expression } = node;
				if (expression.type === "Literal") continue;
				if (
					changesText ||
					expression.type !== "Identifier" ||
					!scope.props.has(expression.name)
				)
					throw new Ineligible();
				scope.used.add(expression.name);
				continue;
			}
			case "RegularElement":
			case "TitleElement":
			case "SvelteHead":
			case "Component": {
				if (node.type === "Component" && !scope.components.has(node.name))
					throw new Ineligible();
				for (const attribute of node.attributes) {
					if (attribute.type !== "Attribute" || !isStaticValue(attribute.value))
						throw new Ineligible();
				}
				walk(
					node.fragment.nodes,
					scope,
					changesText ||
						(node.type === "Component" &&
							TEXT_CHANGING_COMPONENTS.has(node.name)),
				);
				continue;
			}
			default:
				throw new Ineligible();
		}
	}
};

export const analyzeTemplate = (source: string): TemplateHole[] | null => {
	try {
		const ast = parse(source, { modern: true });
		const components = new Set<string>();
		const props = propsOf(ast.instance?.content, components);
		const scope: Scope = { props, components, used: new Set() };
		walk(ast.fragment.nodes, scope, false);
		return [...scope.used].map((name) => props.get(name)!);
	} catch (error) {
		if (error instanceof Ineligible) return null;
		throw error;
	}
};
