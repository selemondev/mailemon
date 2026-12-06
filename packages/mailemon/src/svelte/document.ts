import { getContext } from "svelte";

import type { TextDirection } from "../core/types.js";

export interface DocumentSettings {
	lang: string;
	dir: TextDirection;
}

export const DOCUMENT_KEY = Symbol.for("mailemon.document");

export const documentSettings = (): DocumentSettings =>
	getContext<DocumentSettings | undefined>(DOCUMENT_KEY) ?? {
		lang: "en",
		dir: "ltr",
	};
