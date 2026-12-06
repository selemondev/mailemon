import type { Component, ComponentProps } from "svelte";
import { render as renderComponent } from "svelte/server";

import { renderDocument } from "../core/render-document.js";
import type { RenderOptions, RenderResult } from "../core/types.js";
import { DOCUMENT_KEY } from "./document.js";
import type { DocumentSettings } from "./document.js";

type EmailComponent = Component<any>;

export interface SvelteRenderOptions<Props> extends RenderOptions {
	/** Props passed to the email component. */
	props?: Props;
}

export const render = async <Comp extends EmailComponent>(
	component: Comp,
	options: SvelteRenderOptions<ComponentProps<Comp>> = {},
): Promise<RenderResult> => {
	const { props, ...renderOptions } = options;
	const email: EmailComponent = component;
	const context = new Map<symbol, DocumentSettings>([
		[
			DOCUMENT_KEY,
			{ lang: renderOptions.lang ?? "en", dir: renderOptions.dir ?? "ltr" },
		],
	]);
	const output = await renderComponent(email, { props, context });
	return renderDocument(
		{ head: output.head, body: output.body },
		renderOptions,
	);
};
