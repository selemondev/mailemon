import type {
	ApiError,
	ChangeEvent,
	PreviewSettings,
	RenderedTemplate,
	TemplateSource,
} from "../../../../packages/mailemon/src/cli/dev/api.ts";

export type {
	ChangeEvent,
	PreviewSettings,
	RenderedTemplate,
} from "../../../../packages/mailemon/src/cli/dev/api.ts";

export interface Failure {
	message: string;
	stack: string | null;
}

export type Result<Value> =
	| { ok: true; value: Value }
	| { ok: false; failure: Failure };

export const OFFLINE_MESSAGE =
	"The preview server stopped responding. Start mailemon dev again, then reload this page.";

const request = async <Value>(
	path: string,
	init?: RequestInit,
): Promise<Result<Value>> => {
	let response: Response;
	try {
		response = await fetch(path, init);
	} catch {
		return { ok: false, failure: { message: OFFLINE_MESSAGE, stack: null } };
	}
	if (response.ok) {
		const value: Value = await response.json();
		return { ok: true, value };
	}
	const body: ApiError | null = await response.json().catch(() => null);
	return {
		ok: false,
		failure: body?.error ?? {
			message: `The preview server answered ${response.status} ${response.statusText}.`,
			stack: null,
		},
	};
};

export const loadSettings = (): Promise<Result<PreviewSettings>> =>
	request("/api/settings");

export const renderTemplate = (
	template: string,
): Promise<Result<RenderedTemplate>> =>
	request(`/api/render?template=${encodeURIComponent(template)}`);

export const watchChanges = (
	onChange: (event: ChangeEvent) => void,
	onStatus: (connected: boolean) => void,
): (() => void) => {
	const source = new EventSource("/api/events");
	source.addEventListener("open", () => onStatus(true));
	source.addEventListener("error", () => onStatus(false));
	source.addEventListener("change", (message) => {
		const event: ChangeEvent = JSON.parse(message.data);
		onChange(event);
	});
	return () => source.close();
};

export const loadSource = (template: string): Promise<Result<TemplateSource>> =>
	request(`/api/source?template=${encodeURIComponent(template)}`);

export const saveSource = (
	template: string,
	source: string,
): Promise<Result<TemplateSource>> =>
	request(`/api/source?template=${encodeURIComponent(template)}`, {
		method: "PUT",
		headers: {
			"x-mailemon-editor": "1",
			"content-type": "text/plain; charset=utf-8",
		},
		body: source,
	});
