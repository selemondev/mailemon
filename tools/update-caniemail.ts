import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SOURCE_URL = "https://www.caniemail.com/api/data.json";

const packageFile = (path: string): URL =>
	new URL(`../packages/mailemon/src/${path}`, import.meta.url);

const OUTPUT = fileURLToPath(packageFile("check/data/caniemail.ts"));

interface FeatureModule {
	FEATURE_SLUGS: readonly string[];
}

interface ClientModule {
	CLIENT_IDS: readonly string[];
}

type VersionResults = Record<string, string>;

interface CaniemailFeature {
	slug: string;
	title: string;
	last_test_date: string;
	stats: Record<string, Record<string, VersionResults>>;
	notes_by_num: Record<string, string> | null;
}

interface CaniemailApi {
	last_update_date: string;
	data: CaniemailFeature[];
}

type Support = "y" | "n" | "a" | "u";

interface Result {
	support: Support;
	notes: string[];
}

type ClientSource =
	| { kind: "platform"; family: string; platform: string }
	| { kind: "gmail-non-google-account" }
	| { kind: "untested" };

const platform = (family: string, name: string): ClientSource => ({
	kind: "platform",
	family,
	platform: name,
});

const SOURCES = new Map<string, ClientSource>([
	["apple-mail-macos", platform("apple-mail", "macos")],
	["apple-mail-ios", platform("apple-mail", "ios")],
	["gmail-web", platform("gmail", "desktop-webmail")],
	["gmail-ios", platform("gmail", "ios")],
	["gmail-android", platform("gmail", "android")],
	["gmail-non-google-account", { kind: "gmail-non-google-account" }],
	["outlook-windows-classic", platform("outlook", "windows")],
	["outlook-windows-new", { kind: "untested" }],
	["outlook-web", platform("outlook", "outlook-com")],
	["outlook-macos", platform("outlook", "macos")],
	["outlook-ios", platform("outlook", "ios")],
	["outlook-android", platform("outlook", "android")],
	["yahoo", platform("yahoo", "desktop-webmail")],
	["aol", platform("aol", "desktop-webmail")],
	["samsung-email", platform("samsung-email", "android")],
	["thunderbird", platform("thunderbird", "macos")],
]);

const NON_GOOGLE_UNSUPPORTED =
	/(?:not supported|doesn't work|does not render|does not submit[^.]*?) with non google accounts/i;

const NON_GOOGLE_ONLY =
	/only (?:supported|works) with non google accounts|supported with non google accounts only/i;

const SUPPORT_LETTERS = new Set<string>(["y", "n", "a", "u"]);

const isSupport = (letter: string): letter is Support =>
	SUPPORT_LETTERS.has(letter);

const prefixIntegerKeys = (raw: string): string =>
	raw.replace(/"(\d+)":/g, '"v$1":');

const latestResult = (
	feature: CaniemailFeature,
	family: string,
	name: string,
): Result | null => {
	const versions = feature.stats[family]?.[name];
	const latest =
		versions === undefined ? undefined : Object.values(versions).at(-1);
	if (latest === undefined) return null;
	const [letter = "u", ...references] = latest.trim().split(/\s+/);
	if (!isSupport(letter)) {
		throw new Error(`${feature.slug}: unknown support value "${latest}"`);
	}
	const notes = references.flatMap((reference) => {
		const note = feature.notes_by_num?.[`v${reference.replace("#", "")}`];
		return note === undefined ? [] : [note];
	});
	return { support: letter, notes };
};

const forGoogleAccounts = (result: Result): Support => {
	if (
		result.support !== "a" ||
		result.notes.length === 0 ||
		!result.notes.every(
			(note) => NON_GOOGLE_UNSUPPORTED.test(note) || NON_GOOGLE_ONLY.test(note),
		)
	) {
		return result.support;
	}
	return result.notes.some((note) => NON_GOOGLE_ONLY.test(note)) ? "n" : "y";
};

const forNonGoogleAccounts = (feature: CaniemailFeature): Support => {
	const results = [
		latestResult(feature, "gmail", "android"),
		latestResult(feature, "gmail", "ios"),
	].flatMap((result) => (result === null ? [] : [result]));
	const notes = results.flatMap((result) => result.notes);
	if (notes.some((note) => NON_GOOGLE_UNSUPPORTED.test(note))) return "n";
	if (notes.some((note) => NON_GOOGLE_ONLY.test(note))) return "y";
	if (results.some((result) => result.support === "n")) return "n";
	return results[0]?.support ?? "u";
};

const supportFor = (
	feature: CaniemailFeature,
	source: ClientSource,
): Support => {
	if (source.kind === "untested") return "u";
	if (source.kind === "gmail-non-google-account") {
		return forNonGoogleAccounts(feature);
	}
	const result = latestResult(feature, source.family, source.platform);
	if (result === null) return "u";
	return source.family === "gmail" ? forGoogleAccounts(result) : result.support;
};

const isoDate = (date: string): string => {
	const [year = "", month = "", day = ""] = date.trim().slice(0, 10).split("-");
	return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
};

// The root TypeScript project cannot include package sources (TS6307), so these modules load at run time.
const { FEATURE_SLUGS }: FeatureModule = await import(
	packageFile("check/features.ts").href
);
const { CLIENT_IDS }: ClientModule = await import(
	packageFile("core/types.ts").href
);
const clientSources = CLIENT_IDS.map((client) => {
	const source = SOURCES.get(client);
	if (source === undefined) {
		throw new Error(`No caniemail platform is mapped to the client ${client}`);
	}
	return [client, source] as const;
});

const response = await fetch(SOURCE_URL);
if (!response.ok) {
	throw new Error(`${SOURCE_URL} answered ${response.status}`);
}
const api: CaniemailApi = JSON.parse(prefixIntegerKeys(await response.text()));
const bySlug = new Map(api.data.map((feature) => [feature.slug, feature]));

const entries = FEATURE_SLUGS.map((slug) => {
	const feature = bySlug.get(slug);
	if (feature === undefined) {
		throw new Error(`caniemail no longer has the feature ${slug}`);
	}
	const support = {
		title: feature.title.trim(),
		testedAt: isoDate(feature.last_test_date),
		unsupported: clientSources.flatMap(([client, source]) =>
			supportFor(feature, source) === "n" ? [client] : [],
		),
	};
	return `\t\t${JSON.stringify(slug)}: ${JSON.stringify(support)},`;
});

writeFileSync(
	OUTPUT,
	[
		'import type { CaniemailData } from "../features.js";',
		"",
		"/** Subset of caniemail.com data (MIT License, Copyright (c) 2019 Rémi Parmentier), written by `bun tools/update-caniemail.ts`. */",
		"// oxfmt-ignore",
		"export const CANIEMAIL = {",
		`\tupdatedAt: ${JSON.stringify(isoDate(api.last_update_date))},`,
		"\tfeatures: {",
		...entries,
		"\t},",
		"} as const satisfies CaniemailData;",
		"",
	].join("\n"),
);

await Bun.$`bunx oxfmt ${OUTPUT}`.quiet();
console.log(`Wrote ${entries.length} features to ${OUTPUT}`);
