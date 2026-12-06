import { transform } from "lightningcss";
import type { Declaration, Rule } from "lightningcss";

const encoder = new TextEncoder();

export const parseStylesheet = (code: string): Rule[] => {
	let rules: Rule[] = [];
	transform({
		filename: "email.css",
		code: encoder.encode(code),
		errorRecovery: true,
		visitor: {
			StyleSheet(stylesheet) {
				rules = stylesheet.rules;
			},
		},
	});
	return rules;
};

/** Declarations of a style rule in cascade order: normal ones first, then `!important` ones. */
export const ruleDeclarations = (rule: Rule): readonly Declaration[] =>
	rule.type === "style"
		? [
				...(rule.value.declarations?.declarations ?? []),
				...(rule.value.declarations?.importantDeclarations ?? []),
			]
		: [];

export const parseStyleAttribute = (style: string): readonly Declaration[] => {
	const [rule] = /[{}]/.test(style) ? [] : parseStylesheet(`a{${style}}`);
	return rule === undefined ? [] : ruleDeclarations(rule);
};

export const propertyName = (declaration: Declaration): string => {
	if (declaration.property === "unparsed") {
		return declaration.value.propertyId.property;
	}
	if (declaration.property === "custom") return declaration.value.name;
	return declaration.property;
};
