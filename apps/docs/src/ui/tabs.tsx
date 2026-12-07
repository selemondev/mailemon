import type { LayoutTab } from "fumadocs-ui/layouts/shared";

import { sectionIcon } from "./sections";

export function transformTab(tab: LayoutTab): LayoutTab {
	const title = String(tab.title);
	return {
		...tab,
		url: title === "Get started" ? "/" : tab.url,
		icon: sectionIcon(title),
		description: undefined,
	};
}
