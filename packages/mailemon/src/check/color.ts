export interface Rgba {
	r: number;
	g: number;
	b: number;
	alpha: number;
}

interface Lab {
	l: number;
	a: number;
	b: number;
}

type Vector = readonly [number, number, number];
type Matrix = readonly [Vector, Vector, Vector];

export const rgb = (r: number, g: number, b: number): Rgba => ({
	r,
	g,
	b,
	alpha: 1,
});

const toLinear = (channel: number): number =>
	channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const fromLinear = (channel: number): number =>
	channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;

const clamp = (value: number, min: number, max: number): number =>
	Math.min(Math.max(value, min), max);

export const relativeLuminance = (color: Rgba): number =>
	0.2126 * toLinear(color.r / 255) +
	0.7152 * toLinear(color.g / 255) +
	0.0722 * toLinear(color.b / 255);

export const contrastRatio = (first: Rgba, second: Rgba): number => {
	const one = relativeLuminance(first);
	const two = relativeLuminance(second);
	return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
};

export const composite = (top: Rgba, bottom: Rgba): Rgba => ({
	r: top.r * top.alpha + bottom.r * (1 - top.alpha),
	g: top.g * top.alpha + bottom.g * (1 - top.alpha),
	b: top.b * top.alpha + bottom.b * (1 - top.alpha),
	alpha: 1,
});

export const hex = (color: Rgba): string =>
	`#${[color.r, color.g, color.b]
		.map((channel) =>
			Math.round(clamp(channel, 0, 255))
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;

/** Perceived brightness from 0 to 255, the W3C AERT formula Chromium uses to pick colours to invert. */
export const perceivedBrightness = (color: Rgba): number =>
	Math.floor(
		(Math.round(color.r) * 299 +
			Math.round(color.g) * 587 +
			Math.round(color.b) * 114) /
			1000,
	);

const multiply = (matrix: Matrix, vector: Vector): Vector => [
	matrix[0][0] * vector[0] +
		matrix[0][1] * vector[1] +
		matrix[0][2] * vector[2],
	matrix[1][0] * vector[0] +
		matrix[1][1] * vector[1] +
		matrix[1][2] * vector[2],
	matrix[2][0] * vector[0] +
		matrix[2][1] * vector[1] +
		matrix[2][2] * vector[2],
];

const compose = (left: Matrix, right: Matrix): Matrix => {
	const column = (index: 0 | 1 | 2): Vector =>
		multiply(left, [right[0][index], right[1][index], right[2][index]]);
	const [first, second, third] = [column(0), column(1), column(2)];
	return [
		[first[0], second[0], third[0]],
		[first[1], second[1], third[1]],
		[first[2], second[2], third[2]],
	];
};

const invert = ([[a, b, c], [d, e, f], [g, h, i]]: Matrix): Matrix => {
	const determinant =
		a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
	return [
		[
			(e * i - f * h) / determinant,
			(c * h - b * i) / determinant,
			(b * f - c * e) / determinant,
		],
		[
			(f * g - d * i) / determinant,
			(a * i - c * g) / determinant,
			(c * d - a * f) / determinant,
		],
		[
			(d * h - e * g) / determinant,
			(b * g - a * h) / determinant,
			(a * e - b * d) / determinant,
		],
	];
};

const BRADFORD: Matrix = [
	[0.8951, 0.2664, -0.1614],
	[-0.7502, 1.7135, 0.0367],
	[0.0389, 0.0685, 1.0296],
];

const SRGB_TO_XYZ_D65: Matrix = [
	[0.41238642, 0.3575915, 0.18045056],
	[0.21263677, 0.715183, 0.07218022],
	[0.019330615, 0.11919712, 0.95037293],
];

const D50: Vector = [0.964212, 1, 0.825188];
const D65: Vector = [0.95042855, 1, 1.0889004];

const adaptD65ToD50 = (): Matrix => {
	const source = multiply(BRADFORD, D65);
	const target = multiply(BRADFORD, D50);
	const scale: Matrix = [
		[target[0] / source[0], 0, 0],
		[0, target[1] / source[1], 0],
		[0, 0, target[2] / source[2]],
	];
	return compose(invert(BRADFORD), compose(scale, BRADFORD));
};

const SRGB_TO_XYZ_D50 = compose(adaptD65ToD50(), SRGB_TO_XYZ_D65);
const XYZ_D50_TO_SRGB = invert(SRGB_TO_XYZ_D50);

const SIGMA = 6 / 29;

const labFunction = (value: number): number =>
	value > SIGMA ** 3 ? Math.cbrt(value) : value / (3 * SIGMA ** 2) + 4 / 29;

const inverseLabFunction = (value: number): number =>
	value > SIGMA ? value ** 3 : 3 * SIGMA ** 2 * (value - 4 / 29);

/** CIELAB under D50 with Bradford adaptation, as Chromium's dark mode filter computes it (dark_mode_lab_color_space.h). */
export const chromiumLab = {
	toLab(color: Rgba): Lab {
		const linear: Vector = [
			clamp(toLinear(color.r / 255), 0, 1),
			clamp(toLinear(color.g / 255), 0, 1),
			clamp(toLinear(color.b / 255), 0, 1),
		];
		const xyz = multiply(SRGB_TO_XYZ_D50, linear);
		const fx = labFunction(xyz[0] / D50[0]);
		const fy = labFunction(xyz[1] / D50[1]);
		const fz = labFunction(xyz[2] / D50[2]);
		return {
			l: clamp(116 * fy - 16, 0, 100),
			a: clamp(500 * (fx - fy), -128, 128),
			b: clamp(200 * (fy - fz), -128, 128),
		};
	},
	fromLab(lab: Lab, alpha: number): Rgba {
		const l = clamp(lab.l, 0, 100);
		const a = clamp(lab.a, -128, 128);
		const b = clamp(lab.b, -128, 128);
		const fy = (l + 16) / 116;
		const xyz: Vector = [
			inverseLabFunction(fy + a * 0.002) * D50[0],
			inverseLabFunction(fy) * D50[1],
			inverseLabFunction(fy - b * 0.005) * D50[2],
		];
		const [red, green, blue] = multiply(XYZ_D50_TO_SRGB, xyz);
		return {
			r: clamp(fromLinear(red), 0, 1) * 255,
			g: clamp(fromLinear(green), 0, 1) * 255,
			b: clamp(fromLinear(blue), 0, 1) * 255,
			alpha,
		};
	},
};

const COLOR_CONVERT_TO_XYZ: Matrix = [
	[0.4124564, 0.3575761, 0.1804375],
	[0.2126729, 0.7151522, 0.072175],
	[0.0193339, 0.119192, 0.9503041],
];

const COLOR_CONVERT_FROM_XYZ: Matrix = [
	[3.2404542, -1.5371385, -0.4985314],
	[-0.969266, 1.8760108, 0.041556],
	[0.0556434, -0.2040259, 1.0572252],
];

const COLOR_CONVERT_WHITE: Vector = [95.047, 100, 108.883];

const LAB_EPSILON = (6 / 29) ** 3;

const colorConvertForward = (value: number): number =>
	value > LAB_EPSILON ? Math.cbrt(value) : 7.787 * value + 16 / 116;

const colorConvertInverse = (value: number): number =>
	value ** 3 > LAB_EPSILON ? value ** 3 : (value - 16 / 116) / 7.787;

/** CIELAB under D65 as the `color-convert` package computes it, which the `color` package in Outlook.com's dark mode code uses. */
export const colorConvertLab = {
	toLab(color: Rgba): Lab {
		const linear: Vector = [
			toLinear(color.r / 255) * 100,
			toLinear(color.g / 255) * 100,
			toLinear(color.b / 255) * 100,
		];
		const xyz = multiply(COLOR_CONVERT_TO_XYZ, linear);
		const fx = colorConvertForward(xyz[0] / COLOR_CONVERT_WHITE[0]);
		const fy = colorConvertForward(xyz[1] / COLOR_CONVERT_WHITE[1]);
		const fz = colorConvertForward(xyz[2] / COLOR_CONVERT_WHITE[2]);
		return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
	},
	fromLab(lab: Lab, alpha: number): Rgba {
		const fy = (lab.l + 16) / 116;
		const xyz: Vector = [
			(colorConvertInverse(lab.a / 500 + fy) * COLOR_CONVERT_WHITE[0]) / 100,
			(colorConvertInverse(fy) * COLOR_CONVERT_WHITE[1]) / 100,
			(colorConvertInverse(fy - lab.b / 200) * COLOR_CONVERT_WHITE[2]) / 100,
		];
		const [red, green, blue] = multiply(COLOR_CONVERT_FROM_XYZ, xyz);
		return {
			r: clamp(fromLinear(red), 0, 1) * 255,
			g: clamp(fromLinear(green), 0, 1) * 255,
			b: clamp(fromLinear(blue), 0, 1) * 255,
			alpha,
		};
	},
};
