import { decodeHTML } from "entities";
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

import type { MailTransportKind, SentTest } from "./api.js";

export type MailTransport =
	| { kind: "ethereal" }
	| { kind: "smtp"; url: string; from: string };

export interface TestMessage {
	template: string;
	to: string;
	html: string;
	text: string | null;
}

interface Connection {
	transporter: Transporter;
	from: string;
}

export interface Mailer {
	kind: MailTransportKind;
	send: (message: TestMessage) => Promise<SentTest>;
}

export class SendError extends Error {}

const TITLE = /<title>([^<]*)<\/title>/i;
const ADDRESS = /^[^\s@<>]+@[^\s@<>]+$/;

export const transportFromEnv = (
	env: Readonly<Record<string, string | undefined>>,
): MailTransport => {
	const url = env.MAILEMON_SMTP_URL?.trim() ?? "";
	if (url === "") return { kind: "ethereal" };
	const from = env.MAILEMON_SMTP_FROM?.trim() ?? "";
	if (from === "") {
		throw new Error(
			"MAILEMON_SMTP_URL is set but MAILEMON_SMTP_FROM is empty. Set MAILEMON_SMTP_FROM to the sender address.",
		);
	}
	return { kind: "smtp", url, from };
};

const subjectOf = (message: TestMessage): string => {
	const title = decodeHTML(TITLE.exec(message.html)?.[1] ?? "").trim();
	return title === "" ? message.template : title;
};

const connect = async (transport: MailTransport): Promise<Connection> => {
	if (transport.kind === "smtp") {
		return {
			transporter: nodemailer.createTransport(transport.url),
			from: transport.from,
		};
	}
	const account = await nodemailer.createTestAccount();
	return {
		transporter: nodemailer.createTransport({
			host: account.smtp.host,
			port: account.smtp.port,
			secure: account.smtp.secure,
			auth: { user: account.user, pass: account.pass },
		}),
		from: account.user,
	};
};

export const createMailer = (transport: MailTransport): Mailer => {
	let connection: Promise<Connection> | null = null;
	return {
		kind: transport.kind,
		send: async (message) => {
			const to = message.to.trim();
			if (to === "" && transport.kind === "smtp") {
				throw new SendError("Enter the address that gets the test email.");
			}
			if (to !== "" && !ADDRESS.test(to)) {
				throw new SendError(`"${to}" is not an email address.`);
			}
			connection ??= connect(transport);
			let ready: Awaited<typeof connection>;
			try {
				ready = await connection;
			} catch (error) {
				connection = null;
				throw error;
			}
			const recipient = to === "" ? ready.from : to;
			const info = await ready.transporter.sendMail({
				from: ready.from,
				to: recipient,
				subject: subjectOf(message),
				html: message.html,
				text: message.text ?? undefined,
			});
			const previewUrl =
				transport.kind === "ethereal"
					? nodemailer.getTestMessageUrl(info)
					: false;
			return {
				transport: transport.kind,
				to: recipient,
				previewUrl: previewUrl === false ? null : previewUrl,
			};
		},
	};
};
