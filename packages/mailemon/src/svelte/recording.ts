import type { Component } from "svelte";

import {
	attr as svelteAttr,
	attributes as svelteAttributes,
	escape as svelteEscape,
} from "./server-runtime.js";

export * from "./server-runtime.js";

export interface TemplateRecord {
	readonly [key: string]: TemplateValue;
}

export type TemplateFunction = (...values: never[]) => TemplateValue;

export type TemplateValue =
	| string
	| number
	| bigint
	| boolean
	| symbol
	| null
	| undefined
	| TemplateRecord
	| readonly TemplateValue[]
	| TemplateFunction;

export type AttributeValues = Record<string, TemplateValue>;

export type ValueContext = "text" | "attribute";

export interface RecordedValue {
	text: string;
	context: ValueContext;
}

export interface Recording {
	values: RecordedValue[];
	markerOf: (index: number) => string;
}

const MARKER_ATTRIBUTES = new Set([
	"href",
	"src",
	"alt",
	"title",
	"target",
	"rel",
	"name",
]);

const instrumentedComponents = new WeakSet<Component<any>>();

let active: Recording | null = null;

export const markInstrumented = (component: Component<any>): void => {
	instrumentedComponents.add(component);
};

export const isInstrumented = (component: Component<any>): boolean =>
	instrumentedComponents.has(component);

const acceptsMarker = (name: string): boolean => {
	const lower = name.toLowerCase();
	return MARKER_ATTRIBUTES.has(lower) || lower.startsWith("aria-");
};

const isMarkable = (value: TemplateValue): boolean =>
	value !== null &&
	value !== undefined &&
	value !== true &&
	value !== false &&
	!(value instanceof Function);

const record = (
	recording: Recording,
	text: string,
	context: ValueContext,
): string => {
	recording.values.push({ text, context });
	return recording.markerOf(recording.values.length - 1);
};

export const recordDuring = <Result>(
	recording: Recording,
	run: () => Result,
): Result => {
	const previous = active;
	active = recording;
	try {
		return run();
	} finally {
		active = previous;
	}
};

export const escape = (value: TemplateValue, isAttribute?: boolean): string => {
	if (active === null || isAttribute === true)
		return svelteEscape(value, isAttribute);
	return record(active, String(value ?? ""), "text");
};

export const attr = (
	name: string,
	value: TemplateValue,
	isBoolean = false,
): string => {
	if (
		active === null ||
		isBoolean ||
		!isMarkable(value) ||
		!acceptsMarker(name)
	)
		return svelteAttr(name, value, isBoolean);
	return svelteAttr(name, record(active, String(value), "attribute"), false);
};

export const attributes = (
	values: AttributeValues,
	cssHash?: string,
	classes?: Record<string, boolean>,
	styles?: Record<string, string>,
	flags?: number,
): string => {
	if (active === null)
		return svelteAttributes(values, cssHash, classes, styles, flags);
	let marked: AttributeValues | null = null;
	for (const name in values) {
		const value = values[name];
		if (!isMarkable(value) || !acceptsMarker(name)) continue;
		marked ??= { ...values };
		marked[name] = record(active, String(value), "attribute");
	}
	return svelteAttributes(marked ?? values, cssHash, classes, styles, flags);
};

export { svelteEscape as escapeForSvelte };
