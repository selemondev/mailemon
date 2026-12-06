import type { Diagnostic } from "../../core/types.js";

export type MailTransportKind = "ethereal" | "smtp";

export interface PreviewSettings {
	dir: string;
	templates: string[];
	mail: MailTransportKind;
}

export interface PreviewDiagnostic extends Diagnostic {
	affects: string;
}

export interface RenderedTemplate {
	template: string;
	html: string;
	text: string;
	bytes: number;
	renderMs: number;
	diagnostics: PreviewDiagnostic[];
}

export interface ApiError {
	error: { message: string; stack: string | null };
}

export interface SendRequest {
	template: string;
	to: string;
}

export interface SentTest {
	transport: MailTransportKind;
	to: string;
	previewUrl: string | null;
}

export interface ChangeEvent {
	files: string[];
}
