import * as cheerio from "cheerio";

import type { Diagnostic } from "../core/types.js";
import { accessibilityDiagnostics } from "./accessibility.js";
import { contrastDiagnostics } from "./contrast.js";
import { gmailDiagnostics } from "./gmail.js";
import { supportDiagnostics } from "./support.js";

/** Lints rendered email HTML: Gmail limits and syntax that drops a whole `<style>` block, caniemail support, accessibility, and text contrast in light mode, the email's own dark theme and simulated client dark modes. */
export const check = (html: string): Diagnostic[] => {
	const $ = cheerio.load(html);
	return [
		...gmailDiagnostics($, html),
		...accessibilityDiagnostics($),
		...contrastDiagnostics(html),
		...supportDiagnostics($),
	];
};
