import type { CheerioAPI } from "cheerio";

const HYDRATION_MARKER = /^(?:\[!?-?\d*|\]|)$/;

const HASH_MARKER = /^[0-9a-z]{1,7}$/;

export const removeHydrationMarkers = ($: CheerioAPI): void => {
	$("*")
		.addBack()
		.contents()
		.filter(
			(_, node) =>
				node.type === "comment" &&
				(HYDRATION_MARKER.test(node.data) || HASH_MARKER.test(node.data)),
		)
		.remove();
};
