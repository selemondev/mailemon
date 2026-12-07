import type { Component, ComponentProps } from "svelte";
import { render as renderComponent } from "svelte/server";

import { sizeDiagnostics } from "../core/post.js";
import { renderDocument } from "../core/render-document.js";
import type { RenderOptions, RenderResult } from "../core/types.js";
import { highlightCodeBlocks } from "./code-blocks.js";
import { DOCUMENT_KEY } from "./document.js";
import type { DocumentSettings } from "./document.js";
import { escapeForSvelte, isInstrumented, recordDuring } from "./recording.js";
import type { RecordedValue, Recording, ValueContext } from "./recording.js";

export type EmailComponent = Component<any>;

export type EmailProps = ComponentProps<EmailComponent>;

interface RecordedRender {
	head: string;
	body: string;
	values: RecordedValue[];
}

interface CompiledTemplate {
	segments: string[];
	valueOrder: number[];
	valueEncodings: Map<string, string>[];
	styleChars: number;
	diagnostics: RenderResult["diagnostics"];
}

const SIZE_RULES = new Set(["gmail-clip", "email-size", "gmail-style-limit"]);

const ENCODED_CHARACTERS = ["&", '"', "<", ">", "'"];

const ENCODED_PATTERN = /[&"<>']/g;

const TEMPLATES_PER_COMPONENT = 64;

const MARKER_NONCE = Math.random().toString(36).slice(2, 10);

const encoder = new TextEncoder();

const compiledTemplates = new WeakMap<
	EmailComponent,
	Map<string, Promise<CompiledTemplate | null>>
>();

const markerOf = (index: number): string =>
	`mailemonvalue${MARKER_NONCE}n${index}e`;

const MARKER_PATTERN = new RegExp(`mailemonvalue${MARKER_NONCE}n(\\d+)e`, "g");

const probeMarkerOf = (index: number, part: number): string =>
	`mailemonprobe${MARKER_NONCE}n${index}p${part}e`;

export const canCompile = (options: RenderOptions): boolean =>
	options.minify !== true && options.plainText !== true;

const recordRender = (
	component: EmailComponent,
	props: EmailProps | undefined,
	options: RenderOptions,
): RecordedRender | null => {
	const recording: Recording = { values: [], markerOf };
	const context = new Map<symbol, DocumentSettings>([
		[DOCUMENT_KEY, { lang: options.lang ?? "en", dir: options.dir ?? "ltr" }],
	]);
	try {
		return recordDuring(recording, () => {
			const output = renderComponent(component, { props, context });
			return { head: output.head, body: output.body, values: recording.values };
		});
	} catch {
		return null;
	}
};

const encodeForSvelte = (text: string, context: ValueContext): string =>
	escapeForSvelte(text, context === "attribute");

const withValues = (
	recorded: RecordedRender,
	valueFor: (index: number, value: RecordedValue) => string,
) => {
	const replace = (html: string) =>
		html.replace(MARKER_PATTERN, (_, index: string) => {
			const position = Number(index);
			return encodeForSvelte(
				valueFor(position, recorded.values[position]!),
				recorded.values[position]!.context,
			);
		});
	return { head: replace(recorded.head), body: replace(recorded.body) };
};

const pipeline = async (
	content: { head: string; body: string },
	options: RenderOptions,
): Promise<RenderResult> => {
	const code = await highlightCodeBlocks(content.body);
	const head =
		code.css === ""
			? content.head
			: `${content.head}<style>${code.css}</style>`;
	return renderDocument({ head, body: code.body }, options);
};

const splitAtMarkers = (html: string) => {
	const segments: string[] = [];
	const valueOrder: number[] = [];
	let segmentStart = 0;
	for (const match of html.matchAll(MARKER_PATTERN)) {
		segments.push(html.slice(segmentStart, match.index));
		valueOrder.push(Number(match[1]));
		segmentStart = match.index + match[0].length;
	}
	segments.push(html.slice(segmentStart));
	return { segments, valueOrder };
};

const encodingProbeOf = (index: number): string =>
	probeMarkerOf(index, 0) +
	ENCODED_CHARACTERS.map(
		(character, position) => character + probeMarkerOf(index, position + 1),
	).join("");

const detectEncodings = (
	html: string,
	valueOrder: number[],
): Map<string, string>[] | null => {
	const encodings: Map<string, string>[] = [];
	let searchStart = 0;
	for (const index of valueOrder) {
		const opening = probeMarkerOf(index, 0);
		const openingIndex = html.indexOf(opening, searchStart);
		if (openingIndex === -1) return null;
		let cursor = openingIndex + opening.length;
		const encoding = new Map<string, string>();
		for (const [position, character] of ENCODED_CHARACTERS.entries()) {
			const marker = probeMarkerOf(index, position + 1);
			const markerIndex = html.indexOf(marker, cursor);
			if (markerIndex === -1) return null;
			encoding.set(character, html.slice(cursor, markerIndex));
			cursor = markerIndex + marker.length;
		}
		encodings.push(encoding);
		searchStart = cursor;
	}
	return encodings;
};

const assembleHtml = (template: CompiledTemplate, values: string[]): string => {
	let html = template.segments[0]!;
	for (const [position, index] of template.valueOrder.entries()) {
		const encoding = template.valueEncodings[position]!;
		html +=
			values[index]!.replace(ENCODED_PATTERN, (character) =>
				encoding.get(character)!,
			) + template.segments[position + 1]!;
	}
	return html;
};

const nonSizeDiagnostics = (
	result: RenderResult,
): RenderResult["diagnostics"] =>
	result.diagnostics.filter((diagnostic) => !SIZE_RULES.has(diagnostic.rule));

const compileTemplate = async (
	recorded: RecordedRender,
	options: RenderOptions,
): Promise<CompiledTemplate | null> => {
	const layout = await pipeline(
		{ head: recorded.head, body: recorded.body },
		options,
	);
	const { segments, valueOrder } = splitAtMarkers(layout.html);
	const probe = await pipeline(
		withValues(recorded, (index) => encodingProbeOf(index)),
		options,
	);
	const valueEncodings = detectEncodings(probe.html, valueOrder);
	if (valueEncodings === null) return null;
	const template = {
		segments,
		valueOrder,
		valueEncodings,
		styleChars: layout.size.styleChars,
		diagnostics: nonSizeDiagnostics(layout),
	} satisfies CompiledTemplate;
	const verificationValues = recorded.values.map(
		(_, index) =>
			` https://example.test/${probeMarkerOf(index, 9)}?q=1&r="<>' `,
	);
	const verification = await pipeline(
		withValues(recorded, (index) => verificationValues[index]!),
		options,
	);
	const matchesRuntime =
		verification.html === assembleHtml(template, verificationValues) &&
		verification.size.styleChars === template.styleChars &&
		JSON.stringify(nonSizeDiagnostics(verification)) ===
			JSON.stringify(template.diagnostics);
	return matchesRuntime ? template : null;
};

const compiledTemplateFor = (
	component: EmailComponent,
	recorded: RecordedRender,
	options: RenderOptions,
): Promise<CompiledTemplate | null> => {
	const cacheKey = `${options.colorScheme}\n${options.lang}\n${options.dir}\n${recorded.head}\n${recorded.body}`;
	const templates =
		compiledTemplates.get(component) ??
		new Map<string, Promise<CompiledTemplate | null>>();
	compiledTemplates.set(component, templates);
	const cached = templates.get(cacheKey);
	if (cached !== undefined) {
		templates.delete(cacheKey);
		templates.set(cacheKey, cached);
		return cached;
	}
	const pending = compileTemplate(recorded, options).catch(() => null);
	templates.set(cacheKey, pending);
	if (templates.size > TEMPLATES_PER_COMPONENT)
		templates.delete(templates.keys().next().value!);
	return pending;
};

export const renderCompiled = async (
	component: EmailComponent,
	props: EmailProps | undefined,
	options: RenderOptions,
): Promise<RenderResult | null> => {
	if (!isInstrumented(component)) return null;
	const recorded = recordRender(component, props, options);
	if (recorded === null) return null;
	const template = await compiledTemplateFor(component, recorded, options);
	if (template === null) return null;
	const html = assembleHtml(
		template,
		recorded.values.map((value) => value.text),
	);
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
