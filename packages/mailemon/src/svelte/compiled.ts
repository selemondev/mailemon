import type { Component } from "svelte";

import type { TemplateHole } from "../compiler/analyze.js";
import { sizeDiagnostics } from "../core/post.js";
import type { RenderOptions, RenderResult } from "../core/types.js";

export type EmailComponent = Component<any>;

type Renderer = (props: Record<string, string>) => Promise<RenderResult>;

interface Skeleton {
	parts: string[];
	order: number[];
	styleChars: number;
	diagnostics: RenderResult["diagnostics"];
}

const SIZE_RULES = new Set(["gmail-clip", "email-size", "gmail-style-limit"]);

const encoder = new TextEncoder();

const templates = new WeakMap<EmailComponent, TemplateHole[]>();

const skeletons = new WeakMap<
	EmailComponent,
	Map<string, Promise<Skeleton | null>>
>();

export const registerTemplate = (
	component: EmailComponent,
	holes: TemplateHole[],
): void => {
	templates.set(component, holes);
};

export const holesOf = (component: EmailComponent): TemplateHole[] | null =>
	templates.get(component) ?? null;

export const canCompile = (options: RenderOptions): boolean =>
	options.minify !== true && options.plainText !== true;

const escapeText = (text: string): string =>
	text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const sentinelsOf = (holes: TemplateHole[], round: string): string[] => {
	const seed = Math.random().toString(36).slice(2, 10);
	return holes.map((_, index) => `mlmn${round}${seed}h${index}z`);
};

const propsFrom = (holes: TemplateHole[], values: string[]) =>
	Object.fromEntries(holes.map((hole, index) => [hole.name, values[index]!]));

const cut = (html: string, sentinels: string[]) => {
	const parts: string[] = [];
	const order: number[] = [];
	let last = 0;
	if (sentinels.length > 0) {
		for (const match of html.matchAll(new RegExp(sentinels.join("|"), "g"))) {
			parts.push(html.slice(last, match.index));
			order.push(sentinels.indexOf(match[0]));
			last = match.index + match[0].length;
		}
	}
	parts.push(html.slice(last));
	return { parts, order };
};

const join = (skeleton: Skeleton, values: string[]): string => {
	let html = skeleton.parts[0]!;
	for (const [index, hole] of skeleton.order.entries())
		html += values[hole]! + skeleton.parts[index + 1]!;
	return html;
};

const withoutSize = (result: RenderResult): RenderResult["diagnostics"] =>
	result.diagnostics.filter((diagnostic) => !SIZE_RULES.has(diagnostic.rule));

const buildSkeleton = async (
	holes: TemplateHole[],
	renderRuntime: Renderer,
): Promise<Skeleton | null> => {
	const first = sentinelsOf(holes, "a");
	const sample = await renderRuntime(propsFrom(holes, first));
	const skeleton = {
		...cut(sample.html, first),
		styleChars: sample.size.styleChars,
		diagnostics: withoutSize(sample),
	} satisfies Skeleton;
	const second = sentinelsOf(holes, "b");
	const check = await renderRuntime(propsFrom(holes, second));
	const agrees =
		check.html === join(skeleton, second) &&
		check.size.styleChars === skeleton.styleChars &&
		JSON.stringify(withoutSize(check)) === JSON.stringify(skeleton.diagnostics);
	return agrees ? skeleton : null;
};

const skeletonFor = (
	component: EmailComponent,
	holes: TemplateHole[],
	options: RenderOptions,
	renderRuntime: Renderer,
): Promise<Skeleton | null> => {
	const key = JSON.stringify([options.colorScheme, options.lang, options.dir]);
	const byOptions =
		skeletons.get(component) ?? new Map<string, Promise<Skeleton | null>>();
	skeletons.set(component, byOptions);
	const known = byOptions.get(key);
	if (known !== undefined) return known;
	const pending = buildSkeleton(holes, renderRuntime);
	byOptions.set(key, pending);
	return pending;
};

export const renderCompiled = async (
	component: EmailComponent,
	holes: TemplateHole[],
	options: RenderOptions,
	textOf: (name: string) => string | undefined,
	renderRuntime: Renderer,
): Promise<RenderResult | null> => {
	const skeleton = await skeletonFor(component, holes, options, renderRuntime);
	if (skeleton === null) return null;
	const values = holes.map((hole) =>
		escapeText(textOf(hole.name) ?? String(hole.fallback ?? "")),
	);
	const html = join(skeleton, values);
	const bytes = encoder.encode(html).length;
	return {
		html,
		text: null,
		size: { bytes, styleChars: skeleton.styleChars },
		diagnostics: [
			...skeleton.diagnostics,
			...sizeDiagnostics(bytes, skeleton.styleChars),
		],
	};
};
