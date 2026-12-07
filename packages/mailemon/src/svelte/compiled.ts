import type { Component } from "svelte";

import type { TemplateSlot } from "../compiler/analyze.js";
import { sizeDiagnostics } from "../core/post.js";
import type { RenderOptions, RenderResult } from "../core/types.js";

export type EmailComponent = Component<any>;

type RuntimeRenderer = (props: Record<string, string>) => Promise<RenderResult>;

interface CompiledTemplate {
	segments: string[];
	slotOrder: number[];
	slotEncodings: Map<string, string>[];
	styleChars: number;
	diagnostics: RenderResult["diagnostics"];
}

const SIZE_RULES = new Set(["gmail-clip", "email-size", "gmail-style-limit"]);

const ENCODED_CHARACTERS = ["&", '"', "<", ">", "'"];

const ENCODED_PATTERN = /[&"<>']/g;

const encoder = new TextEncoder();

const templateSlots = new WeakMap<EmailComponent, TemplateSlot[]>();

const compiledTemplates = new WeakMap<
	EmailComponent,
	Map<string, Promise<CompiledTemplate | null>>
>();

export const registerTemplate = (
	component: EmailComponent,
	slots: TemplateSlot[],
): void => {
	templateSlots.set(component, slots);
};

export const slotsOf = (component: EmailComponent): TemplateSlot[] | null =>
	templateSlots.get(component) ?? null;

export const canCompile = (options: RenderOptions): boolean =>
	options.minify !== true && options.plainText !== true;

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

const propsFromValues = (slots: TemplateSlot[], values: string[]) =>
	Object.fromEntries(slots.map((slot, index) => [slot.name, values[index]!]));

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

const compileTemplate = async (
	slots: TemplateSlot[],
	renderRuntime: RuntimeRenderer,
): Promise<CompiledTemplate | null> => {
	const nonce = Math.random().toString(36).slice(2, 10);
	const placeholders = valuesForSlots(slots, (slot) =>
		placeholderOf("layout", nonce, slot, 0),
	);
	const layoutRender = await renderRuntime(
		propsFromValues(slots, placeholders),
	);
	const { segments, slotOrder } = splitAtPlaceholders(
		layoutRender.html,
		placeholders,
	);
	const probeRender = await renderRuntime(
		propsFromValues(
			slots,
			valuesForSlots(slots, (slot) => encodingProbeOf(nonce, slot)),
		),
	);
	const slotEncodings = detectSlotEncodings(probeRender.html, nonce, slotOrder);
	if (slotEncodings === null) return null;
	const template = {
		segments,
		slotOrder,
		slotEncodings,
		styleChars: layoutRender.size.styleChars,
		diagnostics: nonSizeDiagnostics(layoutRender),
	} satisfies CompiledTemplate;
	const verificationValues = valuesForSlots(
		slots,
		(slot) =>
			` https://example.test/${placeholderOf("verify", nonce, slot, 0)}?q=1&r="<>' `,
	);
	const verificationRender = await renderRuntime(
		propsFromValues(slots, verificationValues),
	);
	const matchesRuntime =
		verificationRender.html === assembleHtml(template, verificationValues) &&
		verificationRender.size.styleChars === template.styleChars &&
		JSON.stringify(nonSizeDiagnostics(verificationRender)) ===
			JSON.stringify(template.diagnostics);
	return matchesRuntime ? template : null;
};

const compiledTemplateFor = (
	component: EmailComponent,
	slots: TemplateSlot[],
	options: RenderOptions,
	renderRuntime: RuntimeRenderer,
): Promise<CompiledTemplate | null> => {
	const cacheKey = JSON.stringify([
		options.colorScheme,
		options.lang,
		options.dir,
	]);
	const templatesByOptions =
		compiledTemplates.get(component) ??
		new Map<string, Promise<CompiledTemplate | null>>();
	compiledTemplates.set(component, templatesByOptions);
	const cached = templatesByOptions.get(cacheKey);
	if (cached !== undefined) return cached;
	const pending = compileTemplate(slots, renderRuntime);
	templatesByOptions.set(cacheKey, pending);
	return pending;
};

export const renderCompiled = async (
	component: EmailComponent,
	slots: TemplateSlot[],
	options: RenderOptions,
	readProp: (name: string) => string | null | undefined,
	renderRuntime: RuntimeRenderer,
): Promise<RenderResult | null> => {
	const template = await compiledTemplateFor(
		component,
		slots,
		options,
		renderRuntime,
	);
	if (template === null) return null;
	const values: string[] = [];
	for (const slot of slots) {
		const propValue = readProp(slot.name);
		const value = propValue === undefined ? slot.defaultValue : propValue;
		if ((value === null || value === undefined) && slot.usedInAttribute)
			return null;
		values.push(String(value ?? ""));
	}
	const html = assembleHtml(template, values);
	const bytes = encoder.encode(html).length;
	return {
		html,
		text: null,
		size: { bytes, styleChars: template.styleChars },
		diagnostics: [
			...template.diagnostics,
			...sizeDiagnostics(bytes, template.styleChars),
		],
	};
};
