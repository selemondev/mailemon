const TOKEN = /(<!--[\s\S]*?-->|<[^>]+>)/;
const VOID_TAGS = new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"source",
	"track",
	"wbr",
]);
const RAW_TEXT_TAGS = new Set(["style", "script"]);
const INDENT = "  ";

const tagName = (token: string): string =>
	/^<\/?([a-zA-Z][\w:-]*)/.exec(token)?.[1]?.toLowerCase() ?? "";

export const formatHtml = (html: string): string => {
	const lines: string[] = [];
	let depth = 0;
	let rawText: string | null = null;
	for (const token of html.split(TOKEN)) {
		if (token === "") continue;
		const pad = INDENT.repeat(depth);
		if (rawText !== null && token.toLowerCase() !== `</${rawText}>`) {
			for (const line of token.replaceAll("}", "}\n").split("\n")) {
				if (line.trim() !== "") lines.push(`${pad}${line.trim()}`);
			}
			continue;
		}
		if (!token.startsWith("<")) {
			if (token.trim() !== "") lines.push(`${pad}${token.trim()}`);
			continue;
		}
		if (token.startsWith("<!")) {
			lines.push(`${pad}${token}`);
			continue;
		}
		const name = tagName(token);
		if (token.startsWith("</")) {
			depth = Math.max(0, depth - 1);
			rawText = null;
			lines.push(`${INDENT.repeat(depth)}${token}`);
			continue;
		}
		lines.push(`${pad}${token}`);
		if (VOID_TAGS.has(name) || token.endsWith("/>")) continue;
		depth += 1;
		if (RAW_TEXT_TAGS.has(name)) rawText = name;
	}
	return lines.join("\n");
};
