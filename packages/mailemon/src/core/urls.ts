import type { CheerioAPI } from "cheerio";
import type { AnyNode, Element } from "domhandler";

export const URL_SCOPE = "data-mailemon-url";
export const URL_BASE = "data-base";
export const URL_PARAMETERS = "data-parameters";

const URL_ATTRIBUTES = new Map<string, readonly string[]>([
	["a", ["href"]],
	["area", ["href"]],
	["img", ["src", "srcset"]],
	["source", ["src", "srcset"]],
	["video", ["src", "poster"]],
	["table", ["background"]],
	["td", ["background"]],
	["th", ["background"]],
	["v:roundrect", ["href"]],
	["v:image", ["src"]],
	["v:fill", ["src"]],
]);

const SET_ATTRIBUTES = new Set(["srcset"]);
const ABSOLUTE = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;
const NOT_A_PAGE = /^(?:mailto:|tel:|sms:|#|data:|cid:)/i;
const TEMPLATE_TAG = /^(?:\{\{|\{%|\*\||%%|\[\[)/;
const VML_URL =
	/(<v:(?:(?:fill|image)\b[^>]*?\ssrc|roundrect\b[^>]*?\shref)=")([^"]*)(")/g;

interface UrlScope {
	base: string;
	parameters: string;
}

const withBase = (url: string, base: string): string => {
	if (
		base === "" ||
		url === "" ||
		ABSOLUTE.test(url) ||
		NOT_A_PAGE.test(url) ||
		TEMPLATE_TAG.test(url)
	)
		return url;
	return `${base.replace(/\/+$/, "")}/${url.replace(/^(?:\.\/|\/)+/, "")}`;
};

const withParameters = (url: string, parameters: string): string => {
	if (
		parameters === "" ||
		url === "" ||
		NOT_A_PAGE.test(url) ||
		TEMPLATE_TAG.test(url)
	)
		return url;
	const hashAt = url.indexOf("#");
	const path = hashAt === -1 ? url : url.slice(0, hashAt);
	const hash = hashAt === -1 ? "" : url.slice(hashAt);
	const joiner = path.includes("?")
		? path.endsWith("?") || path.endsWith("&") || path.endsWith("&amp;")
			? ""
			: "&amp;"
		: "?";
	return `${path}${joiner}${parameters}${hash}`;
};

const rewrite = (url: string, scope: UrlScope): string =>
	withParameters(withBase(url.trim(), scope.base), scope.parameters);

const rewriteSet = (value: string, scope: UrlScope): string =>
	value
		.split(",")
		.map((candidate) => {
			const [url = "", ...descriptor] = candidate.trim().split(/\s+/);
			return [rewrite(url, scope), ...descriptor].join(" ");
		})
		.join(", ");

const rewriteElement = (element: Element, scope: UrlScope): void => {
	for (const attribute of URL_ATTRIBUTES.get(element.name) ?? []) {
		const value = element.attribs[attribute];
		if (value === undefined) continue;
		element.attribs[attribute] = SET_ATTRIBUTES.has(attribute)
			? rewriteSet(value, scope)
			: rewrite(value, scope);
	}
};

const rewriteNode = (
	node: AnyNode,
	scope: UrlScope,
	done: Set<AnyNode>,
): void => {
	if (done.has(node)) return;
	done.add(node);
	if (node.type === "comment") {
		node.data = node.data.replace(
			VML_URL,
			(_, open: string, url: string, close: string) =>
				`${open}${rewrite(url, scope)}${close}`,
		);
		return;
	}
	if (node.type !== "tag") return;
	rewriteElement(node, scope);
	for (const child of node.children) rewriteNode(child, scope, done);
};

export const rewriteUrls = ($: CheerioAPI): void => {
	const scopes = $(`[${URL_SCOPE}]`).toArray().reverse();
	const done = new Set<AnyNode>();
	for (const wrapper of scopes) {
		const scope: UrlScope = {
			base: wrapper.attribs[URL_BASE] ?? "",
			parameters: (wrapper.attribs[URL_PARAMETERS] ?? "").replace(/^[?&]+/, ""),
		};
		for (const child of wrapper.children) rewriteNode(child, scope, done);
		$(wrapper).replaceWith($(wrapper).contents());
	}
};
