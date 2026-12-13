import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type OgShotId =
	| "invoice-dark"
	| "welcome-light"
	| "two-factor-code-gmail-ios"
	| "password-reset-outlook";

export interface OgBrandBadge {
	src: string;
	label: string;
}

export interface OgFontInput {
	name: string;
	data: Uint8Array;
	generic?: "sans-serif" | "monospace";
}

export interface OgImageSource {
	src: string;
	data: Uint8Array;
	cache: "auto";
}

const DOCS_ROOT = fileURLToPath(new URL("../..", import.meta.url));
const REPO_ROOT = resolve(DOCS_ROOT, "../..");
const themeRequire = createRequire(
	resolve(REPO_ROOT, "packages/theme/package.json"),
);

function readAsset(relativePath: string): Uint8Array {
	const direct = resolve(DOCS_ROOT, relativePath);
	if (existsSync(direct)) return readFileSync(direct);
	return readFileSync(resolve(process.cwd(), relativePath));
}

function readThemeFont(specifier: string): Uint8Array {
	return readFileSync(themeRequire.resolve(specifier));
}

const SHOT_FILES: Record<OgShotId, string> = {
	"invoice-dark": "public/og/shots/invoice-dark.webp",
	"welcome-light": "public/og/shots/welcome-light.webp",
	"two-factor-code-gmail-ios": "public/og/shots/two-factor-code-gmail-ios.webp",
	"password-reset-outlook": "public/og/shots/password-reset-outlook.webp",
};

const LOGO_FILES = {
	resend: "public/og/logos/resend.svg",
	postmark: "public/og/logos/postmark.svg",
	sendgrid: "public/og/logos/sendgrid.svg",
	"aws-ses": "public/og/logos/aws-ses.svg",
	mailgun: "public/og/logos/mailgun.svg",
	nodemailer: "public/og/logos/nodemailer.png",
	svelte: "public/og/logos/svelte.svg",
	vite: "public/og/logos/vite.svg",
	github: "public/og/logos/github.svg",
} as const satisfies Record<string, string>;

export const PROVIDER_BRANDS: OgBrandBadge[] = [
	{ src: "og-logo:resend", label: "Resend" },
	{ src: "og-logo:postmark", label: "Postmark" },
	{ src: "og-logo:sendgrid", label: "SendGrid" },
	{ src: "og-logo:aws-ses", label: "Amazon SES" },
	{ src: "og-logo:mailgun", label: "Mailgun" },
	{ src: "og-logo:nodemailer", label: "Nodemailer" },
];

const URL_BRAND_MAP = new Map<string, OgBrandBadge>([
	["/integrations/resend", { src: "og-logo:resend", label: "Resend" }],
	["/integrations/postmark", { src: "og-logo:postmark", label: "Postmark" }],
	["/integrations/sendgrid", { src: "og-logo:sendgrid", label: "SendGrid" }],
	["/integrations/amazon-ses", { src: "og-logo:aws-ses", label: "Amazon SES" }],
	["/integrations/mailgun", { src: "og-logo:mailgun", label: "Mailgun" }],
	[
		"/integrations/nodemailer",
		{ src: "og-logo:nodemailer", label: "Nodemailer" },
	],
	["/guides/sveltekit-setup", { src: "og-logo:svelte", label: "SvelteKit" }],
	["/reference/vite-plugin", { src: "og-logo:vite", label: "Vite" }],
	["/testing/check-in-ci", { src: "og-logo:github", label: "GitHub Actions" }],
]);

let cachedFonts: OgFontInput[] | undefined;
let cachedImages: OgImageSource[] | undefined;

export function getOgFonts(): OgFontInput[] {
	if (cachedFonts) return cachedFonts;
	cachedFonts = [
		{
			name: "Geist",
			data: readThemeFont(
				"@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
			),
			generic: "sans-serif",
		},
		{
			name: "Geist",
			data: readThemeFont(
				"@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2",
			),
		},
		{
			name: "Geist Mono",
			data: readThemeFont(
				"@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
			),
			generic: "monospace",
		},
		{
			name: "Geist Mono",
			data: readThemeFont(
				"@fontsource-variable/geist-mono/files/geist-mono-latin-ext-wght-normal.woff2",
			),
		},
		{
			name: "Geist Mono",
			data: readThemeFont(
				"@fontsource-variable/geist-mono/files/geist-mono-symbols2-wght-normal.woff2",
			),
		},
	];
	return cachedFonts;
}

export function getOgImages(): OgImageSource[] {
	if (cachedImages) return cachedImages;
	const images: OgImageSource[] = [
		{
			src: "og-bg:terrain-center",
			data: readAsset("public/og/terrain-center.webp"),
			cache: "auto",
		},
		{
			src: "og-bg:terrain-split",
			data: readAsset("public/og/terrain-split.webp"),
			cache: "auto",
		},
		{
			src: "og-brand:mark",
			data: readAsset("public/apple-touch-icon.png"),
			cache: "auto",
		},
	];

	for (const [id, filePath] of Object.entries(SHOT_FILES)) {
		images.push({
			src: `og-shot:${id}`,
			data: readAsset(filePath),
			cache: "auto",
		});
	}

	for (const [id, filePath] of Object.entries(LOGO_FILES)) {
		images.push({
			src: `og-logo:${id}`,
			data: readAsset(filePath),
			cache: "auto",
		});
	}

	cachedImages = images;
	return cachedImages;
}

function normalizeDocUrl(url: string): string {
	const stripped = url.replace(/^\/docs(?=\/|$)/, "");
	return stripped === "" ? "/" : stripped;
}

export function ogBrandLogoForUrl(url: string): OgBrandBadge | undefined {
	return URL_BRAND_MAP.get(normalizeDocUrl(url));
}

export function ogShotForUrl(url: string): OgShotId | undefined {
	const normalized = normalizeDocUrl(url);
	if (normalized === "/") return "invoice-dark";
	if (normalized === "/guides/dark-mode") return "two-factor-code-gmail-ios";
	if (normalized === "/concepts/dark-mode-design") {
		return "password-reset-outlook";
	}
	if (normalized === "/tutorials/first-email") return "welcome-light";
	return undefined;
}

export function ogSiteHost(): string {
	return "mailemon.senly.dev";
}
