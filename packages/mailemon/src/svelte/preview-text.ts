const LENGTH = 200;

const PADDING = "\xa0\u200C\u200B\u200D\uFEFF";

const SURROGATE = /[\uD800-\uDFFF]/;

const PADDINGS = Array.from({ length: LENGTH + 1 }, (_, count) =>
	PADDING.repeat(count),
);

export const previewContent = (text: string): string => {
	if (text.length <= LENGTH && !SURROGATE.test(text))
		return text + PADDINGS[LENGTH - text.length]!;
	const shown = Array.from(text).slice(0, LENGTH);
	return shown.join("") + PADDINGS[LENGTH - shown.length]!;
};
