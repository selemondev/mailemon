import type { EmailContent, RenderOptions } from "./types.ts";

const DEFAULT_HEAD = [
	'<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">',
	'<meta name="viewport" content="width=device-width, initial-scale=1">',
	'<meta name="x-apple-disable-message-reformatting">',
	'<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">',
].join("");

const escapeAttribute = (value: string): string =>
	value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

export const DOCTYPE = "<!DOCTYPE html>";

export const buildShell = (
	content: EmailContent,
	options: RenderOptions,
): string => {
	const lang = escapeAttribute(options.lang ?? "en");
	const dir = options.dir ?? "ltr";
	return `<html lang="${lang}" dir="${dir}"><head>${DEFAULT_HEAD}${content.head}</head><body>${content.body}</body></html>`;
};
