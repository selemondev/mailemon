import type { Component, ComponentProps } from "svelte";
import { render as renderComponent } from "svelte/server";

import { renderDocument } from "../core/render-document.ts";
import type { RenderOptions, RenderResult } from "../core/types.ts";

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
	const output = await renderComponent(email, { props });
	return renderDocument(
		{ head: output.head, body: output.body },
		renderOptions,
	);
};

export type { RenderOptions, RenderResult } from "../core/types.ts";
