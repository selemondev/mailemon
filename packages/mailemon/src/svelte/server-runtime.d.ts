import type { AttributeValues, TemplateValue } from "./recording.js";

export function escape(value: TemplateValue, isAttribute?: boolean): string;

export function attr(
	name: string,
	value: TemplateValue,
	isBoolean?: boolean,
): string;

export function attributes(
	values: AttributeValues,
	cssHash?: string,
	classes?: Record<string, boolean>,
	styles?: Record<string, string>,
	flags?: number,
): string;
