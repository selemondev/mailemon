import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import type { ReactNode } from "react";

import { getOgFonts, getOgImages } from "../src/ui/og-assets";
import { OgImage } from "../src/ui/og-image";

const docsDir = join(import.meta.dirname, "..");
const outPath = join(docsDir, "../site/public/og.webp");

const SITE_TAGLINE = "Svelte emails for every inbox";
const SITE_DESCRIPTION =
	"Build HTML emails from Svelte components and vanilla CSS, with dark mode that holds in Gmail, Outlook and Apple Mail.";

interface TakumiResponseModule {
	ImageResponse: new (
		node: ReactNode,
		options: {
			width: number;
			height: number;
			format: "webp";
			quality: number;
			fonts: ReturnType<typeof getOgFonts>;
			images: ReturnType<typeof getOgImages>;
		},
	) => Response;
}

const fumapressRequire = createRequire(import.meta.resolve("fumapress"));
const takumiResponse: TakumiResponseModule =
	fumapressRequire("takumi-js/response");

const response = new takumiResponse.ImageResponse(
	<OgImage
		variant="home"
		title={SITE_TAGLINE}
		description={SITE_DESCRIPTION}
		path="/"
	/>,
	{
		width: 1200,
		height: 630,
		format: "webp",
		quality: 92,
		fonts: getOgFonts(),
		images: getOgImages(),
	},
);

if (!response.ok) {
	throw new Error(`Failed to render home OG image: ${response.status}`);
}

const bytes = new Uint8Array(await response.arrayBuffer());
writeFileSync(outPath, bytes);
console.log(
	`Rendered site home OG image (${bytes.byteLength} bytes) to ${outPath}`,
);
