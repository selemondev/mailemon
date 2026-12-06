export const CLIENT_IDS = [
	"apple-mail-macos",
	"apple-mail-ios",
	"gmail-web",
	"gmail-ios",
	"gmail-android",
	"gmail-non-google-account",
	"outlook-windows-classic",
	"outlook-windows-new",
	"outlook-web",
	"outlook-macos",
	"outlook-ios",
	"outlook-android",
	"yahoo",
	"aol",
	"samsung-email",
	"thunderbird",
] as const;

export type ClientId = (typeof CLIENT_IDS)[number];

export type TextDirection = "ltr" | "rtl" | "auto";

export type ColorSchemeMode = "designed" | "light-only" | "auto";

export type DiagnosticSeverity = "error" | "warning";

export interface SourceLocation {
	file: string;
	line: number;
}

export interface Diagnostic {
	rule: string;
	severity: DiagnosticSeverity;
	message: string;
	clients: readonly ClientId[];
	testedAt: string | null;
	source: SourceLocation | null;
}

export interface RenderOptions {
	/** Dark mode behaviour: `designed` (default) blocks Gmail app inversion and keeps the dark tokens, `light-only` stays light, `auto` lets clients darken the email. */
	colorScheme?: ColorSchemeMode;
	/** Language of the email, written to `<html lang>`. Defaults to `en`. */
	lang?: string;
	/** Text direction of the email, written to `<html dir>`. Defaults to `ltr`. */
	dir?: TextDirection;
}

export interface EmailContent {
	head: string;
	body: string;
}

export interface RenderSize {
	bytes: number;
	styleChars: number;
}

export interface RenderResult {
	html: string;
	size: RenderSize;
	diagnostics: readonly Diagnostic[];
}
