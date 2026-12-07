import type { Component, ComponentProps } from "svelte";
import { render as renderComponent } from "svelte/server";

import { renderDocument } from "../core/render-document.js";
import type { RenderOptions, RenderResult } from "../core/types.js";
import { highlightCodeBlocks } from "./code-blocks.js";
import { canCompile, slotsOf, renderCompiled } from "./compiled.js";
import type { EmailComponent } from "./compiled.js";
import { DOCUMENT_KEY } from "./document.js";
import type { DocumentSettings } from "./document.js";

export interface SvelteRenderOptions<Props> extends RenderOptions {
	/** Props passed to the email component. */
	props?: Props;
}

const renderRuntime = async (
	email: EmailComponent,
	props: ComponentProps<EmailComponent> | undefined,
	renderOptions: RenderOptions,
): Promise<RenderResult> => {
	const context = new Map<symbol, DocumentSettings>([
		[
			DOCUMENT_KEY,
			{ lang: renderOptions.lang ?? "en", dir: renderOptions.dir ?? "ltr" },
		],
	]);
	const output = await renderComponent(email, { props, context });
	const code = await highlightCodeBlocks(output.body);
	const head =
		code.css === "" ? output.head : `${output.head}<style>${code.css}</style>`;
	return renderDocument({ head, body: code.body }, renderOptions);
};

export const render = async <Comp extends EmailComponent>(
	component: Comp,
	options: SvelteRenderOptions<ComponentProps<Comp>> = {},
): Promise<RenderResult> => {
	const { props, ...renderOptions } = options;
	const componentProps: ComponentProps<EmailComponent> | undefined = props;
	const slots = canCompile(renderOptions) ? slotsOf(component) : null;
	if (slots !== null) {
		const compiledResult = await renderCompiled(
			component,
			slots,
			renderOptions,
			(name) => {
				const value = componentProps?.[name];
				return value === undefined || value === null ? value : String(value);
			},
			(placeholderProps) =>
				renderRuntime(component, placeholderProps, renderOptions),
		);
		if (compiledResult !== null) return compiledResult;
	}
	return renderRuntime(component, componentProps, renderOptions);
};
