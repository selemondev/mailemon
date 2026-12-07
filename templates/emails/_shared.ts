export interface Logo {
	src: string;
	darkSrc: string;
	width: number;
	height: number;
}

export interface Brand {
	name: string;
	address: string;
	logo?: Logo;
}

export interface SignInRequest {
	time: string;
	device: string;
	location: string;
}

export interface LineItem {
	description: string;
	quantity: number;
	unitAmount: number;
}

export interface Tax {
	label: string;
	amount: number;
}

export interface Party {
	name: string;
	lines: readonly string[];
}

export interface Detail {
	term: string;
	description: string;
}

export const acme: Brand = {
	name: "Acme",
	address: "Acme Inc., 548 Market Street, San Francisco, CA 94104",
};

export const sampleRequest: SignInRequest = {
	time: "2026-12-06T14:02:00Z",
	device: "Chrome on macOS",
	location: "Berlin, Germany",
};

export const subtotalOf = (items: readonly LineItem[]): number =>
	items.reduce((sum, item) => sum + item.quantity * item.unitAmount, 0);

interface MoneyFormat {
	format: Intl.NumberFormat;
	minorUnits: number;
}

const moneyFormats = new Map<string, MoneyFormat>();

const dateFormats = new Map<string, Intl.DateTimeFormat>();

const moneyFormatOf = (currency: string, locale: string): MoneyFormat => {
	const key = `${locale}\n${currency}`;
	const cached = moneyFormats.get(key);
	if (cached !== undefined) return cached;
	const format = new Intl.NumberFormat(locale, { style: "currency", currency });
	const money = {
		format,
		minorUnits: 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2),
	};
	moneyFormats.set(key, money);
	return money;
};

const dateFormatOf = (
	locale: string,
	options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat => {
	const key = `${locale}\n${JSON.stringify(options)}`;
	const cached = dateFormats.get(key);
	if (cached !== undefined) return cached;
	const format = new Intl.DateTimeFormat(locale, options);
	dateFormats.set(key, format);
	return format;
};

export const formatMoney = (
	amount: number,
	currency: string,
	locale: string,
): string => {
	const { format, minorUnits } = moneyFormatOf(currency, locale);
	return format.format(amount / minorUnits);
};

export const formatDate = (
	iso: string,
	locale: string,
	timeZone: string,
): string =>
	dateFormatOf(locale, { dateStyle: "long", timeZone }).format(new Date(iso));

export const formatDateTime = (
	iso: string,
	locale: string,
	timeZone: string,
): string =>
	dateFormatOf(locale, {
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		timeZone,
		timeZoneName: "short",
	}).format(new Date(iso));

export const requestDetails = (
	request: SignInRequest,
	locale: string,
	timeZone: string,
): Detail[] => [
	{ term: "Time", description: formatDateTime(request.time, locale, timeZone) },
	{ term: "Device", description: request.device },
	{ term: "Location", description: request.location },
];
