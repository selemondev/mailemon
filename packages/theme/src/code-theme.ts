const code = (token: string) => `var(--code-${token})`;

export const codeTheme = {
	name: "mailemon",
	type: "light" as const,
	colors: {
		"editor.background": "#00000000",
		"editor.foreground": code("text"),
	},
	settings: [
		{ settings: { foreground: code("text") } },
		{
			scope: ["comment", "punctuation.definition.comment"],
			settings: { foreground: code("comment") },
		},
		{
			scope: [
				"punctuation",
				"meta.brace",
				"punctuation.definition.tag",
				"punctuation.separator",
			],
			settings: { foreground: code("punctuation") },
		},
		{
			scope: [
				"keyword",
				"storage.type",
				"storage.modifier",
				"keyword.control",
				"keyword.operator.new",
			],
			settings: { foreground: code("keyword") },
		},
		{
			scope: ["entity.name.tag", "support.class.component.svelte"],
			settings: { foreground: code("tag") },
		},
		{
			scope: ["entity.other.attribute-name"],
			settings: { foreground: code("attribute") },
		},
		{
			scope: [
				"string",
				"string.quoted",
				"string.template",
				"markup.inline.raw",
			],
			settings: { foreground: code("string") },
		},
		{
			scope: ["constant.numeric", "constant.language", "support.constant"],
			settings: { foreground: code("number") },
		},
		{
			scope: [
				"entity.name.function",
				"support.function",
				"entity.name.type",
				"entity.name.class",
				"support.class",
				"support.type",
			],
			settings: { foreground: code("component") },
		},
		{
			scope: ["variable", "variable.other", "meta.object-literal.key"],
			settings: { foreground: code("text") },
		},
		{
			scope: ["string.unquoted.argument.shell", "variable.parameter.shell"],
			settings: { foreground: code("text") },
		},
		{
			scope: ["entity.name.function.call.shell", "entity.name.command.shell"],
			settings: { foreground: code("keyword") },
		},
	],
};
