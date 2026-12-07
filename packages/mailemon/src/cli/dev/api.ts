export interface PreviewSettings {
	dir: string;
	templates: string[];
	appVersion: string;
}

export interface RenderedTemplate {
	template: string;
	html: string;
	text: string;
	bytes: number;
	renderMs: number;
}

export interface ApiError {
	error: { message: string; stack: string | null };
}

export interface ChangeEvent {
	files: string[];
}

export interface TemplateSource {
	template: string;
	source: string;
}
