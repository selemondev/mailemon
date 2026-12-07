import { parse } from "svelte/compiler";
import type { AST } from "svelte/compiler";

type PropDefault = string | number | boolean | null | undefined;

export interface TemplateSlot {
	name: string;
	defaultValue: PropDefault;
	usedInAttribute: boolean;
}

type Program = AST.Script["content"];
type Expression = AST.ExpressionTag["expression"];
type FragmentNode = AST.Fragment["nodes"][number];

const LIBRARY_PACKAGE = "mailemon";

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

class NotCompilable extends Error {}

const isStaticValue = (value: AST.Attribute["value"]): boolean => {
	if (value === true) return true;
	if (Array.isArray(value)) return value.every((part) => part.type === "Text");
	return value.expression.type === "Literal";
};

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

const declaredProps = (
	program: Program | undefined,
	components: Set<string>,
): Map<string, TemplateSlot> => {
	const props = new Map<string, TemplateSlot>();
	let declared = false;
	for (const statement of program?.body ?? []) {
		if (statement.type === "ImportDeclaration") {
			if (statement.source.value !== LIBRARY_PACKAGE) continue;
			for (const specifier of statement.specifiers) {
				if (specifier.type === "ImportSpecifier")
					components.add(specifier.local.name);
			}
			continue;
		}
		if (TYPE_ONLY_STATEMENTS.has(statement.type)) continue;
		if (statement.type !== "VariableDeclaration" || declared)
			throw new NotCompilable();
		const [declaration] = statement.declarations;
		if (
			statement.declarations.length !== 1 ||
			declaration === undefined ||
			!isPropsCall(declaration.init) ||
			declaration.id.type !== "ObjectPattern"
		)
			throw new NotCompilable();
		declared = true;
		for (const property of declaration.id.properties) {
			if (
				property.type !== "Property" ||
				property.computed ||
				property.key.type !== "Identifier"
			)
				throw new NotCompilable();
			const name = property.key.name;
			const { value } = property;
			if (value.type === "Identifier" && value.name === name) {
				props.set(name, {
					name,
					defaultValue: undefined,
					usedInAttribute: false,
				});
				continue;
			}
			if (
				value.type !== "AssignmentPattern" ||
				value.left.type !== "Identifier" ||
				value.left.name !== name
			)
				throw new NotCompilable();
			props.set(name, {
				name,
				defaultValue: literalValueOf(value.right),
				usedInAttribute: false,
			});
		}
	}
	return props;
};

interface AnalysisState {
	props: Map<string, TemplateSlot>;
	components: Set<string>;
	referencedProps: Set<string>;
	attributeProps: Set<string>;
}

type AttributeOwner =
	| AST.RegularElement
	| AST.TitleElement
	| AST.SvelteHead
	| AST.Component;

const acceptsDynamicValue = (
	attributeOwner: AttributeOwner,
	name: string,
): boolean =>
	attributeOwner.type === "Component"
		? (COMPONENT_ATTRIBUTES.get(attributeOwner.name)?.has(name) ?? false)
		: attributeOwner.type === "RegularElement" &&
			(ELEMENT_ATTRIBUTES.has(name) || name.startsWith("aria-"));

const analyzeAttribute = (
	attributeOwner: AttributeOwner,
	attribute: AST.Attribute,
	state: AnalysisState,
): void => {
	if (isStaticValue(attribute.value)) return;
	if (
		attribute.value === true ||
		!acceptsDynamicValue(attributeOwner, attribute.name)
	)
		throw new NotCompilable();
	const valueParts = Array.isArray(attribute.value)
		? attribute.value
		: [attribute.value];
	for (const valuePart of valueParts) {
		if (valuePart.type === "Text") continue;
		const { expression } = valuePart;
		if (expression.type === "Literal") continue;
		if (expression.type !== "Identifier" || !state.props.has(expression.name))
			throw new NotCompilable();
		state.referencedProps.add(expression.name);
		state.attributeProps.add(expression.name);
	}
};

const analyzeNodes = (
	nodes: FragmentNode[],
	state: AnalysisState,
	insideTextTransform: boolean,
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
					insideTextTransform ||
					expression.type !== "Identifier" ||
					!state.props.has(expression.name)
				)
					throw new NotCompilable();
				state.referencedProps.add(expression.name);
				continue;
			}
			case "RegularElement":
			case "TitleElement":
			case "SvelteHead":
			case "Component": {
				if (node.type === "Component" && !state.components.has(node.name))
					throw new NotCompilable();
				for (const attribute of node.attributes) {
					if (attribute.type !== "Attribute") throw new NotCompilable();
					analyzeAttribute(node, attribute, state);
				}
				analyzeNodes(
					node.fragment.nodes,
					state,
					insideTextTransform ||
						(node.type === "Component" &&
							TEXT_TRANSFORMING_COMPONENTS.has(node.name)),
				);
				continue;
			}
			default:
				throw new NotCompilable();
		}
	}
};

export const analyzeTemplate = (source: string): TemplateSlot[] | null => {
	try {
		const ast = parse(source, { modern: true });
		const components = new Set<string>();
		const props = declaredProps(ast.instance?.content, components);
		const state: AnalysisState = {
			props,
			components,
			referencedProps: new Set(),
			attributeProps: new Set(),
		};
		analyzeNodes(ast.fragment.nodes, state, false);
		return [...state.referencedProps].map((name) => ({
			...props.get(name)!,
			usedInAttribute: state.attributeProps.has(name),
		}));
	} catch (error) {
		if (error instanceof NotCompilable) return null;
		throw error;
	}
};
