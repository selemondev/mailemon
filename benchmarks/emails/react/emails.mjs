import { createElement as h } from "react";
import {
	Body,
	Button,
	Container,
	Head,
	Heading,
	Hr,
	Html,
	Img,
	Link,
	Preview,
	Text,
} from "react-email";

const card = { maxWidth: 560, padding: 32, background: "#ffffff" };
const cta = {
	padding: "12px 20px",
	borderRadius: 8,
	background: "#111111",
	color: "#ffffff",
};
const muted = { color: "#6b7280", fontSize: 13 };

export const welcome = ({ name }) =>
	h(
		Html,
		null,
		h(Head),
		h(Preview, null, "Welcome to Acme"),
		h(
			Body,
			null,
			h(
				Container,
				{ style: card },
				h(Heading, null, "Welcome to Acme"),
				h(Text, null, `Hi ${name}, the Acme account is ready.`),
				h(Text, null, "Three short steps set up the first workspace."),
				h(Button, { href: "https://acme.com", style: cta }, "Open Acme"),
				h(Hr),
				h(
					Text,
					{ style: muted },
					"Replies to this email reach the Acme support team.",
				),
			),
		),
	);

export const invite = ({ inviter, team, acceptUrl, logoUrl, helpUrl }) =>
	h(
		Html,
		null,
		h(Head),
		h(
			Body,
			null,
			h(
				Container,
				{ style: card },
				h(Img, { src: logoUrl, alt: team, width: 80, height: 24 }),
				h(Text, null, `${inviter} invited you to the ${team} workspace.`),
				h(Button, { href: acceptUrl, style: cta }, "Accept the invite"),
				h(
					Text,
					{ style: muted },
					"Questions? ",
					h(Link, { href: helpUrl }, "Read the help page"),
					".",
				),
			),
		),
	);
