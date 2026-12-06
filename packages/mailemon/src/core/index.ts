export type ColorSchemeMode = "designed" | "light-only" | "auto";

export type TextDirection = "ltr" | "rtl" | "auto";

export type ClientId =
	| "apple-mail-macos"
	| "apple-mail-ios"
	| "gmail-web"
	| "gmail-ios"
	| "gmail-android"
	| "gmail-non-google-account"
	| "outlook-windows-classic"
	| "outlook-windows-new"
	| "outlook-web"
	| "outlook-macos"
	| "outlook-ios"
	| "outlook-android"
	| "yahoo"
	| "aol"
	| "samsung-email"
	| "thunderbird";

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
	colorScheme?: ColorSchemeMode;
	lang?: string;
	dir?: TextDirection;
	plainText?: boolean;
	minify?: boolean;
	baseUrl?: string;
}

export interface RenderSize {
	bytes: number;
	styleChars: number;
}

export interface RenderResult {
	html: string;
	text: string | null;
	size: RenderSize;
	diagnostics: readonly Diagnostic[];
}
