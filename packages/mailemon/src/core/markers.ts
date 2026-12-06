import type { CheerioAPI } from "cheerio";

const HYDRATION_MARKER = /^(?:\[!?-?\d*|\]|)$/;

const HEAD_MARKER = /^[a-z0-9]+$/;

export const removeHydrationMarkers = ($: CheerioAPI): void => {
	$("*")
		.addBack()
		.contents()
		.filter(
			(_, node) => node.type === "comment" && HYDRATION_MARKER.test(node.data),
		)
		.remove();
	$("head")
		.contents()
		.filter((_, node) => node.type === "comment" && HEAD_MARKER.test(node.data))
		.remove();
};
