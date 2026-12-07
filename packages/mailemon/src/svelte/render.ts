import type { Component, ComponentProps } from "svelte";
import { render as renderComponent } from "svelte/server";

import { renderDocument } from "../core/render-document.js";
import type { RenderOptions, RenderResult } from "../core/types.js";
import { highlightCodeBlocks } from "./code-blocks.js";
import { canCompile, holesOf, renderCompiled } from "./compiled.js";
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
	const values: ComponentProps<EmailComponent> | undefined = props;
	const holes = canCompile(renderOptions) ? holesOf(component) : null;
	if (holes !== null) {
		const compiled = await renderCompiled(
			component,
			holes,
			renderOptions,
			(name) => {
				const value = values?.[name];
				return value === undefined ? undefined : String(value ?? "");
			},
			(sample) => renderRuntime(component, sample, renderOptions),
		);
		if (compiled !== null) return compiled;
	}
	return renderRuntime(component, values, renderOptions);
};
