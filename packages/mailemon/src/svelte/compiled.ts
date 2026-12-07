import type { Component, ComponentProps } from "svelte";

import type {
	PropPath,
	TemplatePlan,
	TemplateSlot,
} from "../compiler/analyze.js";
import { sizeDiagnostics } from "../core/post.js";
import type { RenderOptions, RenderResult } from "../core/types.js";

export type EmailComponent = Component<any>;

export type EmailProps = ComponentProps<EmailComponent>;

export type TemplateDefinition = Pick<TemplatePlan, "slots" | "defaults">;

type ConditionsOf = (props: EmailProps) => (boolean | null)[];

type RuntimeRenderer = (props: EmailProps) => Promise<RenderResult>;

interface RegisteredTemplate extends TemplateDefinition {
	conditionsOf: ConditionsOf;
}

interface CompiledTemplate {
	segments: string[];
	slotOrder: number[];
	slotEncodings: Map<string, string>[];
	renderedSlots: Set<number>;
	styleChars: number;
	diagnostics: RenderResult["diagnostics"];
}

interface PathValue {
	readable: boolean;
	value: EmailProps;
}

const SIZE_RULES = new Set(["gmail-clip", "email-size", "gmail-style-limit"]);

const ENCODED_CHARACTERS = ["&", '"', "<", ">", "'"];

const ENCODED_PATTERN = /[&"<>']/g;

const encoder = new TextEncoder();

const registeredTemplates = new WeakMap<EmailComponent, RegisteredTemplate>();

const compiledTemplates = new WeakMap<
	EmailComponent,
	Map<string, Promise<CompiledTemplate | null>>
>();

export const registerTemplate = (
	component: EmailComponent,
	definition: TemplateDefinition,
	conditionsOf: ConditionsOf,
): void => {
	registeredTemplates.set(component, { ...definition, conditionsOf });
};

export const registeredTemplateOf = (
	component: EmailComponent,
): RegisteredTemplate | null => registeredTemplates.get(component) ?? null;

export const canCompile = (options: RenderOptions): boolean =>
	options.minify !== true && options.plainText !== true;

const withDefaults = (
	props: EmailProps,
	defaults: TemplateDefinition["defaults"],
): EmailProps => {
	const values: EmailProps = { ...props };
	for (const [name, value] of Object.entries(defaults))
		if (values[name] === undefined) values[name] = value;
	return values;
};

const readPath = (values: EmailProps, path: PropPath): PathValue => {
	let value: EmailProps = values;
	for (const key of path) {
		if (value === null || value === undefined)
			return { readable: false, value: undefined };
		value = value[key];
	}
	return { readable: true, value };
};

const writePath = (values: EmailProps, path: PropPath, text: string): void => {
	let container: EmailProps = values;
	for (const key of path.slice(0, -1)) {
		const child: EmailProps = container[key];
		container[key] = Array.isArray(child) ? [...child] : { ...child };
		container = container[key];
	}
	container[path.at(-1)!] = text;
};

const propsWithSlotValues = (
	values: EmailProps,
	slots: TemplateSlot[],
	slotValues: string[],
): EmailProps => {
	const props: EmailProps = { ...values };
	for (const [index, slot] of slots.entries())
		writePath(props, slot.path, slotValues[index]!);
	return props;
};

const placeholderOf = (
	pass: string,
	nonce: string,
	slot: number,
	marker: number,
): string => `mailemon-${pass}-${nonce}-${slot}-${marker}-placeholder`;

const encodingProbeOf = (nonce: string, slot: number): string =>
	placeholderOf("probe", nonce, slot, 0) +
	ENCODED_CHARACTERS.map(
		(character, index) =>
			character + placeholderOf("probe", nonce, slot, index + 1),
	).join("");

const valuesForSlots = (
	slots: TemplateSlot[],
	valueFor: (slot: number) => string,
): string[] => slots.map((_, index) => valueFor(index));

const splitAtPlaceholders = (html: string, placeholders: string[]) => {
	const segments: string[] = [];
	const slotOrder: number[] = [];
	let segmentStart = 0;
	if (placeholders.length > 0) {
		for (const match of html.matchAll(
			new RegExp(placeholders.join("|"), "g"),
		)) {
			segments.push(html.slice(segmentStart, match.index));
			slotOrder.push(placeholders.indexOf(match[0]));
			segmentStart = match.index + match[0].length;
		}
	}
	segments.push(html.slice(segmentStart));
	return { segments, slotOrder };
};

const detectSlotEncodings = (
	html: string,
	nonce: string,
	slotOrder: number[],
): Map<string, string>[] | null => {
	const slotEncodings: Map<string, string>[] = [];
	let searchStart = 0;
	for (const slot of slotOrder) {
		const opening = placeholderOf("probe", nonce, slot, 0);
		const openingIndex = html.indexOf(opening, searchStart);
		if (openingIndex === -1) return null;
		let cursor = openingIndex + opening.length;
		const encoding = new Map<string, string>();
		for (const [index, character] of ENCODED_CHARACTERS.entries()) {
			const marker = placeholderOf("probe", nonce, slot, index + 1);
			const markerIndex = html.indexOf(marker, cursor);
			if (markerIndex === -1) return null;
			encoding.set(character, html.slice(cursor, markerIndex));
			cursor = markerIndex + marker.length;
		}
		slotEncodings.push(encoding);
		searchStart = cursor;
	}
	return slotEncodings;
};

const assembleHtml = (template: CompiledTemplate, values: string[]): string => {
	let html = template.segments[0]!;
	for (const [index, slot] of template.slotOrder.entries()) {
		const encoding = template.slotEncodings[index]!;
		const encoded = values[slot]!.replace(ENCODED_PATTERN, (character) =>
			encoding.get(character)!,
		);
		html += encoded + template.segments[index + 1]!;
	}
	return html;
};

const nonSizeDiagnostics = (
	result: RenderResult,
): RenderResult["diagnostics"] =>
	result.diagnostics.filter((diagnostic) => !SIZE_RULES.has(diagnostic.rule));

const sameConditions = (
	template: RegisteredTemplate,
	props: EmailProps,
	expected: string,
): boolean => JSON.stringify(template.conditionsOf(props)) === expected;

const compileTemplate = async (
	template: RegisteredTemplate,
	values: EmailProps,
	conditions: string,
	renderRuntime: RuntimeRenderer,
): Promise<CompiledTemplate | null> => {
	const { slots } = template;
	const nonce = Math.random().toString(36).slice(2, 10);
	const renderWith = async (slotValues: string[]) => {
		const props = propsWithSlotValues(values, slots, slotValues);
		return sameConditions(template, props, conditions)
			? renderRuntime(props)
			: null;
	};
	const placeholders = valuesForSlots(slots, (slot) =>
		placeholderOf("layout", nonce, slot, 0),
	);
	const layoutRender = await renderWith(placeholders);
	if (layoutRender === null) return null;
	const { segments, slotOrder } = splitAtPlaceholders(
		layoutRender.html,
		placeholders,
	);
	const probeRender = await renderWith(
		valuesForSlots(slots, (slot) => encodingProbeOf(nonce, slot)),
	);
	if (probeRender === null) return null;
	const slotEncodings = detectSlotEncodings(probeRender.html, nonce, slotOrder);
	if (slotEncodings === null) return null;
	const compiled = {
		segments,
		slotOrder,
		slotEncodings,
		renderedSlots: new Set(slotOrder),
		styleChars: layoutRender.size.styleChars,
		diagnostics: nonSizeDiagnostics(layoutRender),
	} satisfies CompiledTemplate;
	const verificationValues = valuesForSlots(
		slots,
		(slot) =>
			` https://example.test/${placeholderOf("verify", nonce, slot, 0)}?q=1&r="<>' `,
	);
	const verificationRender = await renderWith(verificationValues);
	const matchesRuntime =
		verificationRender !== null &&
		verificationRender.html === assembleHtml(compiled, verificationValues) &&
		verificationRender.size.styleChars === compiled.styleChars &&
		JSON.stringify(nonSizeDiagnostics(verificationRender)) ===
			JSON.stringify(compiled.diagnostics);
	return matchesRuntime ? compiled : null;
};

const compiledTemplateFor = (
	component: EmailComponent,
	template: RegisteredTemplate,
	values: EmailProps,
	conditions: string,
	options: RenderOptions,
	renderRuntime: RuntimeRenderer,
): Promise<CompiledTemplate | null> => {
	const cacheKey = JSON.stringify([
		options.colorScheme,
		options.lang,
		options.dir,
		conditions,
	]);
	const templatesByKey =
		compiledTemplates.get(component) ??
		new Map<string, Promise<CompiledTemplate | null>>();
	compiledTemplates.set(component, templatesByKey);
	const cached = templatesByKey.get(cacheKey);
	if (cached !== undefined) return cached;
	const pending = compileTemplate(template, values, conditions, renderRuntime);
	templatesByKey.set(cacheKey, pending);
	return pending;
};

export const renderCompiled = async (
	component: EmailComponent,
	template: RegisteredTemplate,
	options: RenderOptions,
	props: EmailProps | undefined,
	renderRuntime: RuntimeRenderer,
): Promise<RenderResult | null> => {
	const values = withDefaults(props ?? {}, template.defaults);
	const conditions = JSON.stringify(template.conditionsOf(props ?? {}));
	const compiled = await compiledTemplateFor(
		component,
		template,
		values,
		conditions,
		options,
		renderRuntime,
	);
	if (compiled === null) return null;
	const slotValues: string[] = [];
	for (const [index, slot] of template.slots.entries()) {
		const { readable, value } = readPath(values, slot.path);
		const rendered = compiled.renderedSlots.has(index);
		if (
			rendered &&
			(!readable ||
				(slot.usedInAttribute && (value === null || value === undefined)))
		)
			return null;
		slotValues.push(String(value ?? ""));
	}
	const html = assembleHtml(compiled, slotValues);
	const bytes = encoder.encode(html).length;
	return {
		html,
		text: null,
		size: { bytes, styleChars: compiled.styleChars },
		diagnostics: [
			...compiled.diagnostics,
			...sizeDiagnostics(bytes, compiled.styleChars),
		],
	};
};
