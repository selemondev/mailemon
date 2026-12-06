import type { EmailContent, RenderOptions } from "./types.js";

const DEFAULT_HEAD = [
	'<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">',
	'<meta name="viewport" content="width=device-width, initial-scale=1">',
	'<meta name="x-apple-disable-message-reformatting">',
	'<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">',
	'<!--[if mso]><style>td,th,div,p,a,h1,h2,h3,h4,h5,h6{font-family:"Segoe UI",sans-serif;mso-line-height-rule:exactly;}</style><![endif]-->',
].join("");

const OUTLOOK_SETTINGS =
	'<span style="display:none"><!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings><w:WordDocument><w:DontUseAdvancedTypographyReadingMail/></w:WordDocument></xml><![endif]--></span>';

export const escapeAttribute = (value: string): string =>
	value
		.replaceAll("&", "&amp;")
		.replaceAll('"', "&quot;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;");

export const DOCTYPE = "<!DOCTYPE html>";

export const buildShell = (
	content: EmailContent,
	options: RenderOptions,
): string => {
	const lang = escapeAttribute(options.lang ?? "en");
	const dir = options.dir ?? "ltr";
	return `<html lang="${lang}" dir="${dir}" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><head>${DEFAULT_HEAD}${content.head}</head><body class="body" style="margin:0;padding:0;">${OUTLOOK_SETTINGS}${content.body}</body></html>`;
};
