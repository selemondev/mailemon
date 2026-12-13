import type { ReactNode } from "react";

import {
	type OgBrandBadge,
	type OgShotId,
	ogBrandLogoForUrl,
	ogShotForUrl,
	ogSiteHost,
	PROVIDER_BRANDS,
} from "./og-assets";
import { sectionDescriptionOf } from "./sections";

export type OgVariant = "home" | "showcase" | "terminal" | "code" | "docs";

export type OgCodePreset =
	| "component"
	| "render-api"
	| "vite-plugin"
	| "css-tokens"
	| "sveltekit-setup"
	| "rendering-pipeline"
	| "email-css-constraints";

export type OgTerminalPreset =
	| "cli"
	| "check-in-ci"
	| "check-in-tests"
	| "check-api";

export interface OgImageProps {
	title: string;
	description?: string;
	variant?: OgVariant;
	section?: string;
	group?: string;
	path?: string;
	footerNote?: string;
	shot?: OgShotId;
	shotLabel?: string;
	brand?: OgBrandBadge;
	brands?: OgBrandBadge[];
	terminalPreset?: OgTerminalPreset;
	codePreset?: OgCodePreset;
	componentTag?: string;
}

const FONT_DISPLAY = "Geist, sans-serif";
const FONT_BODY = "Geist, sans-serif";
const FONT_MONO = "Geist Mono, monospace";

const COLOR = {
	canvas: "#090B0A",
	ink: "#F4F7F4",
	secondary: "#B0BAB3",
	muted: "#7B857F",
	brand: "#2EBE4E",
	brandLight: "#6EE04A",
	brandPale: "#B2F05A",
	lemon: "#FFE443",
	frameBg: "#101412",
	frameHeader: "#161C19",
	frameBorder: "rgba(220, 240, 228, 0.14)",
	frameInnerBorder: "rgba(220, 240, 228, 0.08)",
	codeGutter: "#546059",
	codeText: "#EEF1EC",
	codeMuted: "#8F9B94",
	codeKeyword: "#F0937E",
	codeTag: "#95B3F3",
	codeAttr: "#E3C46C",
	codeString: "#9FD192",
	codeNumber: "#C9A2F0",
	codeComponent: "#5FD0BD",
	tileBg: "#FFFFFF",
	tileBorder: "rgba(255, 255, 255, 0.2)",
};

const SHOT_CONFIG: Record<
	OgShotId,
	{
		label: string;
		bg: string;
		width: number;
		height: number;
		left: number;
		top: number;
	}
> = {
	"invoice-dark": {
		label: "Apple Mail · Dark mode",
		bg: "#121212",
		width: 584,
		height: 1075,
		left: 14,
		top: -10,
	},
	"welcome-light": {
		label: "Welcome · Light mode",
		bg: "#F6F6F6",
		width: 584,
		height: 781,
		left: 14,
		top: -8,
	},
	"two-factor-code-gmail-ios": {
		label: "Gmail iOS · Dark mode",
		bg: "#0A0A0A",
		width: 584,
		height: 699,
		left: 14,
		top: -6,
	},
	"password-reset-outlook": {
		label: "Outlook.com · Dark mode",
		bg: "#121212",
		width: 584,
		height: 753,
		left: 14,
		top: -8,
	},
};

interface CliLine {
	kind: "cmd" | "ok" | "info" | "accent";
	text: string;
}

interface CliSession {
	title: string;
	footerLeft: string;
	footerRight: string;
	lines: CliLine[];
}

function cliSessionFor(preset?: OgTerminalPreset): CliSession {
	if (preset === "check-in-ci") {
		return {
			title: "mailemon check",
			footerLeft: "mailemon check --dir src/lib/emails",
			footerRight: "CI gate · exit 0",
			lines: [
				{ kind: "cmd", text: "mailemon check --dir src/lib/emails" },
				{ kind: "info", text: "Checking 4 templates across 16 clients" },
				{ kind: "ok", text: "welcome.svelte · 18.4 KB · 0 errors" },
				{ kind: "ok", text: "receipt.svelte · 24.1 KB · 0 errors" },
				{ kind: "ok", text: "invoice.svelte · 27.6 KB · 0 errors" },
				{ kind: "ok", text: "Gmail 102 KB clip & dark contrast passed" },
				{ kind: "accent", text: "All 4 email templates ready to ship" },
			],
		};
	}
	if (preset === "check-in-tests") {
		return {
			title: "bun test emails/",
			footerLeft: "mailemon/check",
			footerRight: "render() · check(html)",
			lines: [
				{ kind: "cmd", text: "bun test emails/receipt.test.ts" },
				{ kind: "ok", text: "renders Receipt HTML and plain text" },
				{ kind: "ok", text: "stays below Gmail 102 KB clip limit" },
				{ kind: "ok", text: "passes WCAG contrast in light & dark" },
				{ kind: "ok", text: "emits MSO conditional VML for Outlook" },
				{ kind: "info", text: "0 errors, 0 warnings across 4 assertions" },
				{ kind: "accent", text: "4 pass · 0 fail in 38ms" },
			],
		};
	}
	if (preset === "check-api") {
		return {
			title: "mailemon/check",
			footerLeft: "check(result.html)",
			footerRight: "16 email clients",
			lines: [
				{ kind: "cmd", text: "check(html)" },
				{ kind: "ok", text: "gmail-clip · 22.8 KB / 102 KB" },
				{ kind: "ok", text: "css-support · LightningCSS lowered" },
				{ kind: "ok", text: "dark-contrast · AA ratio >= 4.5:1" },
				{ kind: "ok", text: "image-alt · all images described" },
				{ kind: "ok", text: "outlook-vml · buttons & containers valid" },
				{ kind: "accent", text: "0 errors · ready for delivery" },
			],
		};
	}
	return {
		title: "mailemon",
		footerLeft: "mailemon CLI",
		footerRight: "dev · check · export",
		lines: [
			{ kind: "cmd", text: "mailemon dev --dir emails" },
			{ kind: "ok", text: "Preview server listening on :3000" },
			{ kind: "cmd", text: "mailemon check --dir emails" },
			{ kind: "ok", text: "Verified 4 templates across 16 clients" },
			{ kind: "cmd", text: "mailemon export --minify --plain-text" },
			{ kind: "ok", text: "Wrote HTML and .txt to ./out" },
			{ kind: "accent", text: "Dark mode holds in Gmail & Outlook" },
		],
	};
}

interface CodeSegment {
	text: string;
	color?: string;
}

interface CodeExample {
	file: string;
	badge: string;
	footerLeft: string;
	footerRight: string;
	lines: CodeSegment[][];
}

function componentCodeExample(tag: string): CodeExample {
	const file = `${tag}.svelte`;
	const footerLeft = 'import from "mailemon"';
	const footerRight = "Svelte 5 · Email-safe HTML";

	if (tag === "Button") {
		return {
			file,
			badge: "Svelte 5",
			footerLeft,
			footerRight,
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: "{ Button, Section } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[
					{ text: "<Section", color: COLOR.codeComponent },
					{ text: " padding", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"24px 0"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeComponent },
				],
				[
					{ text: "  <Button", color: COLOR.codeComponent },
					{ text: " href", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"https://example.com/start"', color: COLOR.codeString },
					{ text: " radius", color: COLOR.codeAttr },
					{ text: "={" },
					{ text: "8", color: COLOR.codeNumber },
					{ text: "}>", color: COLOR.codeComponent },
				],
				[{ text: "    Open workspace" }],
				[{ text: "  </Button>", color: COLOR.codeComponent }],
				[{ text: "</Section>", color: COLOR.codeComponent }],
			],
		};
	}

	if (tag === "Columns" || tag === "Column" || tag === "Row") {
		return {
			file,
			badge: "Svelte 5",
			footerLeft,
			footerRight,
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: "{ Columns, Column, Text } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[
					{ text: "<Columns", color: COLOR.codeComponent },
					{ text: " columns", color: COLOR.codeAttr },
					{ text: "={" },
					{ text: "2", color: COLOR.codeNumber },
					{ text: "} " },
					{ text: "width", color: COLOR.codeAttr },
					{ text: "={" },
					{ text: "520", color: COLOR.codeNumber },
					{ text: "} " },
					{ text: "gap", color: COLOR.codeAttr },
					{ text: "={" },
					{ text: "16", color: COLOR.codeNumber },
					{ text: "}>", color: COLOR.codeComponent },
				],
				[
					{ text: "  <Column>", color: COLOR.codeComponent },
					{ text: "<Text>", color: COLOR.codeComponent },
					{ text: "Billed to" },
					{ text: "</Text></Column>", color: COLOR.codeComponent },
				],
				[
					{ text: "  <Column>", color: COLOR.codeComponent },
					{ text: "<Text>", color: COLOR.codeComponent },
					{ text: "From Acme" },
					{ text: "</Text></Column>", color: COLOR.codeComponent },
				],
				[{ text: "</Columns>", color: COLOR.codeComponent }],
			],
		};
	}

	if (tag === "OutlookBackground") {
		return {
			file,
			badge: "MSO VML",
			footerLeft,
			footerRight: "Classic Outlook safe",
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: "{ OutlookBackground, Heading } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[
					{ text: "<OutlookBackground", color: COLOR.codeComponent },
					{ text: " src", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"https://example.com/hero.jpg"', color: COLOR.codeString },
				],
				[
					{ text: "  color", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"#18181b"', color: COLOR.codeString },
					{ text: " width", color: COLOR.codeAttr },
					{ text: "={" },
					{ text: "600", color: COLOR.codeNumber },
					{ text: "} " },
					{ text: "height", color: COLOR.codeAttr },
					{ text: "={" },
					{ text: "240", color: COLOR.codeNumber },
					{ text: "}>", color: COLOR.codeComponent },
				],
				[
					{ text: "  <Heading>", color: COLOR.codeComponent },
					{ text: "Release 2.0" },
					{ text: "</Heading>", color: COLOR.codeComponent },
				],
				[{ text: "</OutlookBackground>", color: COLOR.codeComponent }],
			],
		};
	}

	if (tag === "Outlook" || tag === "NotOutlook") {
		return {
			file,
			badge: "MSO",
			footerLeft,
			footerRight: "Classic Outlook safe",
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: `{ ${tag}, Text } ` },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[{ text: `<${tag}>`, color: COLOR.codeComponent }],
				[
					{ text: "  <Text>", color: COLOR.codeComponent },
					{
						text:
							tag === "Outlook"
								? "Shown only in classic Outlook"
								: "Hidden in classic Outlook",
					},
					{ text: "</Text>", color: COLOR.codeComponent },
				],
				[{ text: `</${tag}>`, color: COLOR.codeComponent }],
			],
		};
	}

	if (tag === "CodeBlock") {
		return {
			file,
			badge: "Shiki",
			footerLeft,
			footerRight: "Light & dark tokens",
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: "{ CodeBlock } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[{ text: "<CodeBlock", color: COLOR.codeComponent }],
				[{ text: "  code", color: COLOR.codeAttr }, { text: "={snippet}" }],
				[
					{ text: "  lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
				],
				[
					{ text: "  themes", color: COLOR.codeAttr },
					{ text: "={{ light: " },
					{ text: '"github-light"', color: COLOR.codeString },
					{ text: ", dark: " },
					{ text: '"github-dark"', color: COLOR.codeString },
					{ text: " }}" },
				],
				[{ text: "/>", color: COLOR.codeComponent }],
			],
		};
	}

	if (tag === "CodeInline") {
		return {
			file,
			badge: "Svelte 5",
			footerLeft,
			footerRight: "Light & dark tokens",
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: "{ CodeInline, Text } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[{ text: "<Text>", color: COLOR.codeComponent }],
				[
					{ text: "  Run " },
					{ text: "<CodeInline>", color: COLOR.codeComponent },
					{ text: "mailemon check" },
					{ text: "</CodeInline>", color: COLOR.codeComponent },
					{ text: " before sending." },
				],
				[{ text: "</Text>", color: COLOR.codeComponent }],
			],
		};
	}

	if (tag === "Markdown") {
		return {
			file,
			badge: "GFM",
			footerLeft,
			footerRight: "Styled with --mailemon-*",
			lines: [
				[
					{ text: "<script", color: COLOR.codeTag },
					{ text: " lang", color: COLOR.codeAttr },
					{ text: "=" },
					{ text: '"ts"', color: COLOR.codeString },
					{ text: ">", color: COLOR.codeTag },
				],
				[
					{ text: "  import ", color: COLOR.codeKeyword },
					{ text: "{ Markdown, Section } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "</script>", color: COLOR.codeTag }],
				[{ text: "" }],
				[{ text: "<Section>", color: COLOR.codeComponent }],
				[
					{ text: "  <Markdown", color: COLOR.codeComponent },
					{ text: " source", color: COLOR.codeAttr },
					{ text: "={changelog} " },
					{ text: "/>", color: COLOR.codeComponent },
				],
				[{ text: "</Section>", color: COLOR.codeComponent }],
			],
		};
	}

	return {
		file,
		badge: "Svelte 5",
		footerLeft,
		footerRight,
		lines: [
			[
				{ text: "<script", color: COLOR.codeTag },
				{ text: " lang", color: COLOR.codeAttr },
				{ text: "=" },
				{ text: '"ts"', color: COLOR.codeString },
				{ text: ">", color: COLOR.codeTag },
			],
			[
				{ text: "  import ", color: COLOR.codeKeyword },
				{ text: `{ Body, Container, ${tag} } ` },
				{ text: "from ", color: COLOR.codeKeyword },
				{ text: '"mailemon"', color: COLOR.codeString },
				{ text: ";" },
			],
			[{ text: "</script>", color: COLOR.codeTag }],
			[{ text: "" }],
			[{ text: "<Body>", color: COLOR.codeComponent }],
			[
				{ text: "  <Container", color: COLOR.codeComponent },
				{ text: " width", color: COLOR.codeAttr },
				{ text: "={" },
				{ text: "600", color: COLOR.codeNumber },
				{ text: "}>", color: COLOR.codeComponent },
			],
			[
				{ text: `    <${tag}`, color: COLOR.codeComponent },
				{ text: ">", color: COLOR.codeComponent },
				{ text: "Svelte email content" },
				{ text: `</${tag}>`, color: COLOR.codeComponent },
			],
			[{ text: "  </Container>", color: COLOR.codeComponent }],
			[{ text: "</Body>", color: COLOR.codeComponent }],
		],
	};
}

function codeExampleFor(
	preset?: OgCodePreset,
	componentTag?: string,
): CodeExample {
	if (preset === "component" && componentTag) {
		return componentCodeExample(componentTag);
	}
	if (preset === "vite-plugin") {
		return {
			file: "vite.config.ts",
			badge: "Vite plugin",
			footerLeft: "mailemon/vite",
			footerRight: "HMR preview · SSR",
			lines: [
				[
					{ text: "import ", color: COLOR.codeKeyword },
					{ text: "{ sveltekit } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"@sveltejs/kit/vite"', color: COLOR.codeString },
					{ text: ";" },
				],
				[
					{ text: "import ", color: COLOR.codeKeyword },
					{ text: "{ mailemon } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon/vite"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "" }],
				[
					{ text: "export default ", color: COLOR.codeKeyword },
					{ text: "defineConfig", color: COLOR.codeComponent },
					{ text: "({" },
				],
				[{ text: "  plugins", color: COLOR.codeAttr }, { text: ": [" }],
				[
					{ text: "    mailemon", color: COLOR.codeComponent },
					{ text: "({ " },
					{ text: "emails", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: '"src/lib/emails"', color: COLOR.codeString },
					{ text: " })," },
				],
				[
					{ text: "    sveltekit", color: COLOR.codeComponent },
					{ text: "()," },
				],
				[{ text: "  ]," }],
				[{ text: "});" }],
			],
		};
	}
	if (preset === "css-tokens") {
		return {
			file: "theme.css",
			badge: "CSS tokens",
			footerLeft: "--mailemon-*",
			footerRight: "Light & dark themes",
			lines: [
				[{ text: ":root", color: COLOR.codeTag }, { text: " {" }],
				[
					{ text: "  --mailemon-surface", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "#fffffe", color: COLOR.codeString },
					{ text: ";" },
				],
				[
					{ text: "  --mailemon-ink", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "#1a1a1a", color: COLOR.codeString },
					{ text: ";" },
				],
				[
					{ text: "  --mailemon-accent", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "#0b6e5c", color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "}" }],
				[{ text: "" }],
				[
					{ text: "@media ", color: COLOR.codeKeyword },
					{ text: "(prefers-color-scheme: dark) {" },
				],
				[
					{ text: "  :root", color: COLOR.codeTag },
					{ text: " { " },
					{ text: "--mailemon-surface", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "#141917", color: COLOR.codeString },
					{ text: "; }" },
				],
				[{ text: "}" }],
			],
		};
	}
	if (preset === "sveltekit-setup") {
		return {
			file: "+server.ts",
			badge: "SvelteKit",
			footerLeft: "mailemon · SvelteKit",
			footerRight: "Server route SSR",
			lines: [
				[
					{ text: "import ", color: COLOR.codeKeyword },
					{ text: "{ render } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[
					{ text: "import ", color: COLOR.codeKeyword },
					{ text: "Welcome " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"$lib/emails/welcome.svelte"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "" }],
				[
					{ text: "export async function ", color: COLOR.codeKeyword },
					{ text: "POST", color: COLOR.codeComponent },
					{ text: "({ request }) {" },
				],
				[
					{ text: "  const ", color: COLOR.codeKeyword },
					{ text: "{ email, name } = " },
					{ text: "await ", color: COLOR.codeKeyword },
					{ text: "request.json();" },
				],
				[
					{ text: "  const ", color: COLOR.codeKeyword },
					{ text: "{ html, text } = " },
					{ text: "await ", color: COLOR.codeKeyword },
					{ text: "render", color: COLOR.codeComponent },
					{ text: "(Welcome, {" },
				],
				[
					{ text: "    props", color: COLOR.codeAttr },
					{ text: ": { name }, " },
					{ text: "plainText", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "true", color: COLOR.codeNumber },
					{ text: "," },
				],
				[{ text: "  });" }],
				[{ text: "}" }],
			],
		};
	}
	if (preset === "rendering-pipeline") {
		return {
			file: "pipeline.ts",
			badge: "Pipeline",
			footerLeft: "renderDocument()",
			footerRight: "CSS inline · MSO · Dark",
			lines: [
				[
					{ text: "import ", color: COLOR.codeKeyword },
					{ text: "{ renderDocument } " },
					{ text: "from ", color: COLOR.codeKeyword },
					{ text: '"mailemon"', color: COLOR.codeString },
					{ text: ";" },
				],
				[{ text: "" }],
				[
					{ text: "const ", color: COLOR.codeKeyword },
					{ text: "result = " },
					{ text: "renderDocument", color: COLOR.codeComponent },
					{ text: "(" },
				],
				[{ text: "  { head, body }," }],
				[{ text: "  {" }],
				[
					{ text: "    colorScheme", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: '"designed"', color: COLOR.codeString },
					{ text: "," },
				],
				[
					{ text: "    plainText", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "true", color: COLOR.codeNumber },
					{ text: "," },
				],
				[
					{ text: "    minify", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "true", color: COLOR.codeNumber },
					{ text: "," },
				],
				[{ text: "  }," }],
				[{ text: ");" }],
			],
		};
	}
	if (preset === "email-css-constraints") {
		return {
			file: "email.css",
			badge: "Vanilla CSS",
			footerLeft: "LightningCSS lowering",
			footerRight: "Gmail · Outlook · Apple",
			lines: [
				[{ text: ".cta", color: COLOR.codeTag }, { text: " {" }],
				[
					{ text: "  background", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "rgb(11, 110, 92)", color: COLOR.codeString },
					{ text: ";" },
				],
				[
					{ text: "  color", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "#ffffff", color: COLOR.codeString },
					{ text: ";" },
				],
				[
					{ text: "  border-radius", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "8px", color: COLOR.codeNumber },
					{ text: ";" },
				],
				[
					{ text: "  padding", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "12px 20px", color: COLOR.codeNumber },
					{ text: ";" },
				],
				[{ text: "}" }],
				[{ text: "" }],
				[
					{ text: "@media ", color: COLOR.codeKeyword },
					{ text: "(prefers-color-scheme: dark) {" },
				],
				[
					{ text: "  .cta { " },
					{ text: "background", color: COLOR.codeAttr },
					{ text: ": " },
					{ text: "#2ebe4e", color: COLOR.codeString },
					{ text: "; }" },
				],
				[{ text: "}" }],
			],
		};
	}
	return {
		file: "render.ts",
		badge: "TypeScript",
		footerLeft: 'import { render } from "mailemon"',
		footerRight: "HTML · Text · Diagnostics",
		lines: [
			[
				{ text: "import ", color: COLOR.codeKeyword },
				{ text: "{ render } " },
				{ text: "from ", color: COLOR.codeKeyword },
				{ text: '"mailemon"', color: COLOR.codeString },
				{ text: ";" },
			],
			[
				{ text: "import ", color: COLOR.codeKeyword },
				{ text: "Receipt " },
				{ text: "from ", color: COLOR.codeKeyword },
				{ text: '"./emails/receipt.svelte"', color: COLOR.codeString },
				{ text: ";" },
			],
			[{ text: "" }],
			[
				{ text: "const ", color: COLOR.codeKeyword },
				{ text: "{ html, text, size } = " },
				{ text: "await ", color: COLOR.codeKeyword },
				{ text: "render", color: COLOR.codeComponent },
				{ text: "(Receipt, {" },
			],
			[
				{ text: "  props", color: COLOR.codeAttr },
				{ text: ": { receiptNumber: " },
				{ text: '"2041-7730"', color: COLOR.codeString },
				{ text: " }," },
			],
			[
				{ text: "  colorScheme", color: COLOR.codeAttr },
				{ text: ": " },
				{ text: '"designed"', color: COLOR.codeString },
				{ text: "," },
			],
			[
				{ text: "  plainText", color: COLOR.codeAttr },
				{ text: ": " },
				{ text: "true", color: COLOR.codeNumber },
				{ text: "," },
			],
			[{ text: "});" }],
		],
	};
}

function clampText(
	text: string | undefined,
	maxChars: number,
): string | undefined {
	if (!text) return undefined;
	const clean = text.replace(/\s+/g, " ").trim();
	if (!clean) return undefined;
	if (clean.length <= maxChars) return clean;
	const sliced = clean.slice(0, maxChars - 1).replace(/\s+\S*$/, "");
	return `${sliced}…`;
}

function displayTitleSize(title: string, compact: boolean): number {
	const len = title.length;
	if (compact) {
		if (len <= 18) return 54;
		if (len <= 32) return 46;
		if (len <= 48) return 40;
		return 34;
	}
	if (len <= 24) return 64;
	if (len <= 42) return 54;
	if (len <= 60) return 44;
	return 38;
}

function formatRoutePath(path?: string): string {
	const host = ogSiteHost();
	if (!path || path === "/") return host;
	const normalized = path.startsWith("/") ? path : `/${path}`;
	const full = `${host}${normalized}`;
	if (full.length <= 54) return full;
	return `${full.slice(0, 53)}…`;
}

function MailemonWordmark({ size = 30 }: { size?: number }) {
	const fontSize = Math.round(size * 0.88);
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
			<img
				src="og-brand:mark"
				width={size}
				height={size}
				style={{
					width: size,
					height: size,
					borderRadius: Math.round(size * 0.24),
					boxShadow: "0 4px 16px rgba(0, 0, 0, 0.45)",
				}}
			/>
			<span
				style={{
					fontFamily: FONT_DISPLAY,
					fontSize,
					fontWeight: 600,
					letterSpacing: "-0.03em",
					color: COLOR.ink,
					lineHeight: 1,
				}}
			>
				Mailemon
			</span>
		</div>
	);
}

function CheckGlyph({ color }: { color: string }) {
	return (
		<svg
			width={15}
			height={15}
			viewBox="0 0 16 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			style={{ flexShrink: 0, marginTop: 3 }}
		>
			<path
				d="M3.2 8.4L6.4 11.6L12.8 4.8"
				stroke={color}
				strokeWidth="1.9"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

function ArrowGlyph({ color }: { color: string }) {
	return (
		<svg
			width={15}
			height={15}
			viewBox="0 0 16 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			style={{ flexShrink: 0, marginTop: 3 }}
		>
			<path
				d="M3 8H12.5M9 4.5L12.5 8L9 11.5"
				stroke={color}
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

function BrandTile({
	badge,
	size = 44,
}: {
	badge: OgBrandBadge;
	size?: number;
}) {
	const iconSize = Math.round(size * 0.6);
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				width: size,
				height: size,
				borderRadius: 11,
				backgroundColor: COLOR.tileBg,
				border: `1px solid ${COLOR.tileBorder}`,
				boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
			}}
		>
			<img
				src={badge.src}
				width={iconSize}
				height={iconSize}
				style={{
					width: iconSize,
					height: iconSize,
					objectFit: "contain",
				}}
			/>
		</div>
	);
}

function ShotFrame({ shot, label }: { shot: OgShotId; label?: string }) {
	const config = SHOT_CONFIG[shot];
	const caption = label ?? config.label;
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				width: "100%",
				height: "100%",
				backgroundColor: COLOR.frameBg,
				borderTop: `1px solid ${COLOR.frameBorder}`,
				borderLeft: `1px solid ${COLOR.frameBorder}`,
				borderTopLeftRadius: 14,
				overflow: "hidden",
				boxShadow: "-16px 20px 56px rgba(0, 0, 0, 0.78)",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					height: 38,
					paddingLeft: 16,
					paddingRight: 18,
					backgroundColor: COLOR.frameHeader,
					borderBottom: `1px solid ${COLOR.frameInnerBorder}`,
					flexShrink: 0,
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
					<div
						style={{
							width: 8,
							height: 8,
							borderRadius: 99,
							backgroundColor: "#334039",
						}}
					/>
					<div
						style={{
							width: 8,
							height: 8,
							borderRadius: 99,
							backgroundColor: "#334039",
						}}
					/>
					<div
						style={{
							width: 8,
							height: 8,
							borderRadius: 99,
							backgroundColor: "#334039",
						}}
					/>
				</div>
				<div
					style={{
						fontFamily: FONT_MONO,
						fontSize: 12.5,
						fontWeight: 500,
						color: COLOR.codeMuted,
					}}
				>
					{caption}
				</div>
			</div>
			<div
				style={{
					display: "flex",
					flex: 1,
					width: "100%",
					overflow: "hidden",
					backgroundColor: config.bg,
					position: "relative",
				}}
			>
				<img
					src={`og-shot:${shot}`}
					style={{
						position: "absolute",
						top: config.top,
						left: config.left,
						width: config.width,
						height: config.height,
						objectFit: "cover",
						objectPosition: "center top",
					}}
				/>
			</div>
		</div>
	);
}

function TerminalFrame({ preset }: { preset?: OgTerminalPreset }) {
	const session = cliSessionFor(preset);
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				width: "100%",
				height: "100%",
				backgroundColor: COLOR.frameBg,
				borderTop: `1px solid ${COLOR.frameBorder}`,
				borderLeft: `1px solid ${COLOR.frameBorder}`,
				borderTopLeftRadius: 14,
				overflow: "hidden",
				boxShadow: "-16px 20px 56px rgba(0, 0, 0, 0.78)",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					height: 38,
					paddingLeft: 16,
					paddingRight: 18,
					backgroundColor: COLOR.frameHeader,
					borderBottom: `1px solid ${COLOR.frameInnerBorder}`,
					flexShrink: 0,
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: 7 }}>
					<div
						style={{
							width: 8,
							height: 8,
							borderRadius: 99,
							backgroundColor: "#334039",
						}}
					/>
					<div
						style={{
							width: 8,
							height: 8,
							borderRadius: 99,
							backgroundColor: "#334039",
						}}
					/>
					<div
						style={{
							width: 8,
							height: 8,
							borderRadius: 99,
							backgroundColor: "#334039",
						}}
					/>
				</div>
				<div
					style={{
						fontFamily: FONT_MONO,
						fontSize: 13,
						fontWeight: 500,
						color: COLOR.codeMuted,
					}}
				>
					{session.title}
				</div>
			</div>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					flex: 1,
					padding: "26px 28px 28px",
					fontFamily: FONT_MONO,
					fontSize: 15.5,
					lineHeight: 1.5,
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
					{session.lines.map((line, index) => {
						const color =
							line.kind === "cmd"
								? COLOR.codeText
								: line.kind === "ok"
									? COLOR.brandLight
									: line.kind === "accent"
										? COLOR.lemon
										: COLOR.codeMuted;
						return (
							<div
								key={`${index}-${line.text}`}
								style={{
									display: "flex",
									alignItems: "flex-start",
									gap: 10,
									color,
									fontWeight: line.kind === "cmd" ? 600 : 400,
									marginTop: line.kind === "cmd" && index > 0 ? 10 : 0,
								}}
							>
								{line.kind === "cmd" ? (
									<span style={{ color: COLOR.brandLight }}>$</span>
								) : line.kind === "ok" ? (
									<CheckGlyph color={COLOR.brandLight} />
								) : line.kind === "accent" ? (
									<ArrowGlyph color={COLOR.lemon} />
								) : (
									<span style={{ width: 15 }} />
								)}
								<span>{line.text}</span>
							</div>
						);
					})}
				</div>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						paddingTop: 14,
						borderTop: `1px solid ${COLOR.frameInnerBorder}`,
						fontSize: 13,
						color: COLOR.codeMuted,
					}}
				>
					<span>{session.footerLeft}</span>
					<span>{session.footerRight}</span>
				</div>
			</div>
		</div>
	);
}

function CodeFrame({
	preset,
	componentTag,
}: {
	preset?: OgCodePreset;
	componentTag?: string;
}) {
	const example = codeExampleFor(preset, componentTag);
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				width: "100%",
				height: "100%",
				backgroundColor: COLOR.frameBg,
				borderTop: `1px solid ${COLOR.frameBorder}`,
				borderLeft: `1px solid ${COLOR.frameBorder}`,
				borderTopLeftRadius: 14,
				overflow: "hidden",
				boxShadow: "-16px 20px 56px rgba(0, 0, 0, 0.78)",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					height: 38,
					paddingLeft: 18,
					paddingRight: 18,
					backgroundColor: COLOR.frameHeader,
					borderBottom: `1px solid ${COLOR.frameInnerBorder}`,
					flexShrink: 0,
				}}
			>
				<div
					style={{
						fontFamily: FONT_MONO,
						fontSize: 13,
						fontWeight: 500,
						color: COLOR.codeText,
					}}
				>
					{example.file}
				</div>
				<div
					style={{
						fontFamily: FONT_MONO,
						fontSize: 12.5,
						fontWeight: 500,
						color: COLOR.codeMuted,
					}}
				>
					{example.badge}
				</div>
			</div>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					flex: 1,
					padding: "24px 26px 28px 22px",
					fontFamily: FONT_MONO,
					fontSize: 14.5,
					lineHeight: 1.7,
					color: COLOR.codeText,
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
					{example.lines.map((segments, index) => (
						<div
							key={index}
							style={{
								display: "flex",
								alignItems: "center",
							}}
						>
							<span
								style={{
									width: 28,
									color: COLOR.codeGutter,
									fontSize: 12.5,
									flexShrink: 0,
								}}
							>
								{String(index + 1).padStart(2, "0")}
							</span>
							<div style={{ display: "flex", whiteSpace: "pre" }}>
								{segments.map((segment, segIndex) => (
									<span
										key={segIndex}
										style={{
											color: segment.color ?? COLOR.codeText,
											whiteSpace: "pre",
										}}
									>
										{segment.text}
									</span>
								))}
							</div>
						</div>
					))}
				</div>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						paddingTop: 14,
						borderTop: `1px solid ${COLOR.frameInnerBorder}`,
						fontSize: 13,
						color: COLOR.codeMuted,
					}}
				>
					<span>{example.footerLeft}</span>
					<span>{example.footerRight}</span>
				</div>
			</div>
		</div>
	);
}

function Breadcrumb({
	section,
	group,
	variant,
}: {
	section?: string;
	group?: string;
	variant: OgVariant;
}) {
	if (variant === "home") {
		return (
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 10,
					fontFamily: FONT_MONO,
					fontSize: 15,
					fontWeight: 500,
					color: COLOR.secondary,
				}}
			>
				<div
					style={{
						width: 7,
						height: 7,
						borderRadius: 2,
						backgroundColor: COLOR.brandLight,
					}}
				/>
				<span>Open-source Svelte email toolkit</span>
			</div>
		);
	}

	const parts: string[] = [];
	for (const value of [section, group]) {
		if (value && !parts.includes(value)) parts.push(value);
	}
	if (parts.length === 0) return null;

	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				gap: 10,
				fontFamily: FONT_MONO,
				fontSize: 15,
				fontWeight: 500,
				color: COLOR.muted,
			}}
		>
			{parts.map((part, index) => {
				const isLast = index === parts.length - 1;
				return (
					<div
						key={part}
						style={{ display: "flex", alignItems: "center", gap: 10 }}
					>
						{index > 0 ? <span style={{ color: "#3B4A41" }}>/</span> : null}
						<span
							style={{
								color: isLast ? COLOR.brandLight : COLOR.secondary,
							}}
						>
							{part}
						</span>
					</div>
				);
			})}
		</div>
	);
}

export function OgImage({
	title,
	description,
	variant = "docs",
	section,
	group,
	path,
	footerNote,
	shot,
	shotLabel,
	brand,
	brands,
	terminalPreset,
	codePreset,
	componentTag,
}: OgImageProps) {
	const isSplit =
		variant === "showcase" || variant === "terminal" || variant === "code";

	const resolvedTitleSize = displayTitleSize(title, isSplit);
	const resolvedDescription = clampText(description, isSplit ? 142 : 148);
	const routeLabel = formatRoutePath(path);
	const rightFooter =
		footerNote ??
		(variant === "home"
			? "Svelte 5 · Vanilla CSS · Dark mode"
			: section
				? section
				: "Svelte emails for every inbox");

	let rightVisual: ReactNode = null;
	if (variant === "showcase") {
		rightVisual = <ShotFrame shot={shot ?? "invoice-dark"} label={shotLabel} />;
	} else if (variant === "terminal") {
		rightVisual = <TerminalFrame preset={terminalPreset} />;
	} else if (variant === "code") {
		rightVisual = <CodeFrame preset={codePreset} componentTag={componentTag} />;
	}

	const badgeList = brands && brands.length > 0 ? brands : brand ? [brand] : [];

	if (variant === "home") {
		return (
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					width: "100%",
					height: "100%",
					backgroundColor: COLOR.canvas,
					color: COLOR.ink,
					fontFamily: FONT_BODY,
					position: "relative",
					overflow: "hidden",
				}}
			>
				<img
					src="og-bg:terrain-center"
					style={{
						position: "absolute",
						top: 66,
						left: 0,
						width: 1200,
						height: 630,
						objectFit: "cover",
					}}
				/>

				<div
					style={{
						position: "absolute",
						bottom: 0,
						left: 0,
						right: 0,
						height: 116,
						backgroundImage:
							"linear-gradient(180deg, rgba(9, 11, 10, 0) 0%, rgba(9, 11, 10, 0.9) 80%, rgba(9, 11, 10, 0.96) 100%)",
					}}
				/>

				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						padding: "40px 56px 0",
						position: "relative",
					}}
				>
					<MailemonWordmark size={32} />
					<Breadcrumb section={section} group={group} variant={variant} />
				</div>

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						flex: 1,
						padding: "0 92px 192px",
						gap: 18,
						textAlign: "center",
						position: "relative",
					}}
				>
					<div
						style={{
							fontFamily: FONT_DISPLAY,
							fontSize: 64,
							fontWeight: 600,
							lineHeight: 1.04,
							letterSpacing: "-0.04em",
							color: COLOR.ink,
							maxWidth: 920,
						}}
					>
						{title}
					</div>
					{resolvedDescription ? (
						<div
							style={{
								fontFamily: FONT_BODY,
								fontSize: 21.5,
								fontWeight: 400,
								lineHeight: 1.44,
								color: COLOR.secondary,
								maxWidth: 760,
							}}
						>
							{resolvedDescription}
						</div>
					) : null}
				</div>

				<div
					style={{
						position: "absolute",
						bottom: 28,
						left: 56,
						right: 56,
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<div
						style={{
							fontFamily: FONT_MONO,
							fontSize: 16,
							fontWeight: 500,
							color: COLOR.ink,
						}}
					>
						{routeLabel}
					</div>
					<div
						style={{
							fontFamily: FONT_BODY,
							fontSize: 16,
							fontWeight: 500,
							color: COLOR.secondary,
						}}
					>
						{rightFooter}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				width: "100%",
				height: "100%",
				backgroundColor: COLOR.canvas,
				color: COLOR.ink,
				fontFamily: FONT_BODY,
				position: "relative",
				overflow: "hidden",
			}}
		>
			<img
				src={isSplit ? "og-bg:terrain-split" : "og-bg:terrain-center"}
				style={{
					position: "absolute",
					top: isSplit ? 28 : 66,
					left: 0,
					width: 1200,
					height: 630,
					objectFit: "cover",
				}}
			/>

			<div
				style={{
					position: "absolute",
					bottom: 0,
					left: 0,
					right: 0,
					height: isSplit ? 124 : 116,
					backgroundImage:
						"linear-gradient(180deg, rgba(9, 11, 10, 0) 0%, rgba(9, 11, 10, 0.9) 78%, rgba(9, 11, 10, 0.96) 100%)",
				}}
			/>

			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: isSplit ? "38px 52px 0" : "42px 56px 0",
					position: "relative",
				}}
			>
				<MailemonWordmark size={30} />
				<Breadcrumb section={section} group={group} variant={variant} />
			</div>

			{isSplit ? (
				<div
					style={{
						display: "flex",
						flexDirection: "row",
						flex: 1,
						paddingTop: 22,
						paddingLeft: 52,
						position: "relative",
						overflow: "hidden",
					}}
				>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
							width: 536,
							paddingRight: 36,
							paddingBottom: 32,
							flexShrink: 0,
						}}
					>
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								justifyContent: "center",
								flex: 1,
								paddingBottom: 64,
								gap: 18,
							}}
						>
							{badgeList.length > 0 ? (
								<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
									{badgeList.map((item) => (
										<BrandTile key={item.src} badge={item} size={42} />
									))}
									{badgeList.length === 1 &&
									badgeList[0] &&
									badgeList[0].label.toLowerCase() !==
										title.trim().toLowerCase() ? (
										<span
											style={{
												fontFamily: FONT_MONO,
												fontSize: 15,
												fontWeight: 500,
												color: COLOR.secondary,
												marginLeft: 2,
											}}
										>
											{badgeList[0].label}
										</span>
									) : null}
								</div>
							) : null}

							<div
								style={{
									fontFamily: FONT_DISPLAY,
									fontSize: resolvedTitleSize,
									fontWeight: 600,
									lineHeight: 1.06,
									letterSpacing: "-0.035em",
									color: COLOR.ink,
								}}
							>
								{title}
							</div>

							{resolvedDescription ? (
								<div
									style={{
										fontFamily: FONT_BODY,
										fontSize: 20,
										fontWeight: 400,
										lineHeight: 1.48,
										color: COLOR.secondary,
									}}
								>
									{resolvedDescription}
								</div>
							) : null}
						</div>

						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: 4,
							}}
						>
							<div
								style={{
									fontFamily: FONT_MONO,
									fontSize: 15.5,
									fontWeight: 500,
									color: COLOR.ink,
								}}
							>
								{routeLabel}
							</div>
							<div
								style={{
									fontFamily: FONT_BODY,
									fontSize: 14.5,
									fontWeight: 400,
									color: COLOR.secondary,
								}}
							>
								{rightFooter}
							</div>
						</div>
					</div>

					<div
						style={{
							display: "flex",
							flex: 1,
							paddingTop: 6,
							overflow: "hidden",
						}}
					>
						{rightVisual}
					</div>
				</div>
			) : (
				<>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							justifyContent: "center",
							flex: 1,
							padding: "0 72px 196px 56px",
							gap: 18,
							position: "relative",
						}}
					>
						{badgeList.length > 0 ? (
							<div style={{ display: "flex", alignItems: "center", gap: 14 }}>
								{badgeList.map((item) => (
									<BrandTile key={item.src} badge={item} size={54} />
								))}
								{badgeList.length === 1 &&
								badgeList[0] &&
								badgeList[0].label.toLowerCase() !==
									title.trim().toLowerCase() ? (
									<span
										style={{
											fontFamily: FONT_MONO,
											fontSize: 17,
											fontWeight: 500,
											color: COLOR.secondary,
										}}
									>
										{badgeList[0].label}
									</span>
								) : null}
							</div>
						) : null}

						<div
							style={{
								fontFamily: FONT_DISPLAY,
								fontSize: resolvedTitleSize,
								fontWeight: 600,
								lineHeight: 1.07,
								letterSpacing: "-0.035em",
								color: COLOR.ink,
								maxWidth: 940,
							}}
						>
							{title}
						</div>

						{resolvedDescription ? (
							<div
								style={{
									fontFamily: FONT_BODY,
									fontSize: 23,
									fontWeight: 400,
									lineHeight: 1.48,
									color: COLOR.secondary,
									maxWidth: 840,
								}}
							>
								{resolvedDescription}
							</div>
						) : null}
					</div>

					<div
						style={{
							position: "absolute",
							bottom: 28,
							left: 56,
							right: 56,
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<div
							style={{
								fontFamily: FONT_MONO,
								fontSize: 16,
								fontWeight: 500,
								color: COLOR.ink,
							}}
						>
							{routeLabel}
						</div>
						<div
							style={{
								fontFamily: FONT_BODY,
								fontSize: 16,
								fontWeight: 500,
								color: COLOR.secondary,
							}}
						>
							{rightFooter}
						</div>
					</div>
				</>
			)}
		</div>
	);
}

function normalizeDocUrl(url: string): string {
	const stripped = url.replace(/^\/docs(?=\/|$)/, "");
	return stripped === "" ? "/" : stripped;
}

function publicDocsPath(url: string): string {
	const normalized = normalizeDocUrl(url);
	return normalized === "/" ? "/docs" : `/docs${normalized}`;
}

export function docsOgProps({
	title,
	description,
	url,
	section,
	group,
}: {
	title: string;
	description?: string;
	url: string;
	section?: string;
	group?: string;
}): OgImageProps {
	const normalized = normalizeDocUrl(url);
	const path = publicDocsPath(url);
	const footerNote = sectionDescriptionOf(section);
	const brand = ogBrandLogoForUrl(normalized);

	if (normalized === "/reference/cli") {
		return {
			variant: "terminal",
			title,
			description,
			section: section ?? "Reference",
			group,
			path,
			footerNote,
			terminalPreset: "cli",
		};
	}

	if (normalized === "/testing/check-in-ci") {
		return {
			variant: "terminal",
			title,
			description,
			section: section ?? "Testing",
			group,
			path,
			footerNote,
			brand,
			terminalPreset: "check-in-ci",
		};
	}

	if (normalized === "/testing/check-in-tests") {
		return {
			variant: "terminal",
			title,
			description,
			section: section ?? "Testing",
			group,
			path,
			footerNote,
			terminalPreset: "check-in-tests",
		};
	}

	if (normalized === "/reference/check-api") {
		return {
			variant: "terminal",
			title,
			description,
			section: section ?? "Reference",
			group,
			path,
			footerNote,
			terminalPreset: "check-api",
		};
	}

	if (normalized.startsWith("/components/")) {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Components",
			group,
			path,
			footerNote,
			codePreset: "component",
			componentTag: title,
		};
	}

	if (normalized === "/reference/render-api") {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Reference",
			group,
			path,
			footerNote,
			codePreset: "render-api",
		};
	}

	if (normalized === "/reference/vite-plugin") {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Reference",
			group,
			path,
			footerNote,
			brand,
			codePreset: "vite-plugin",
		};
	}

	if (normalized === "/reference/css-tokens") {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Reference",
			group,
			path,
			footerNote,
			codePreset: "css-tokens",
		};
	}

	if (normalized === "/guides/sveltekit-setup") {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Get started",
			group: group ?? "Guides",
			path,
			footerNote,
			brand,
			codePreset: "sveltekit-setup",
		};
	}

	if (normalized === "/concepts/rendering-pipeline") {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Concepts",
			group,
			path,
			footerNote,
			codePreset: "rendering-pipeline",
		};
	}

	if (normalized === "/concepts/email-css-constraints") {
		return {
			variant: "code",
			title,
			description,
			section: section ?? "Concepts",
			group,
			path,
			footerNote,
			codePreset: "email-css-constraints",
		};
	}

	const shot = ogShotForUrl(normalized);
	if (shot) {
		return {
			variant: "showcase",
			title: normalized === "/" ? "Mailemon documentation" : title,
			description,
			section: section ?? "Get started",
			group,
			path,
			footerNote,
			shot,
			brand,
		};
	}

	if (normalized === "/integrations/send-emails") {
		return {
			variant: "docs",
			title,
			description,
			section: section ?? "Integrations",
			group,
			path,
			footerNote,
			brands: PROVIDER_BRANDS,
		};
	}

	return {
		variant: "docs",
		title,
		description,
		section: section ?? "Docs",
		group,
		path,
		footerNote,
		brand,
	};
}
