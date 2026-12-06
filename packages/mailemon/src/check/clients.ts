import type { ClientId } from "../core/types.js";

const CLIENT_NAMES = {
	"apple-mail-macos": "Apple Mail on macOS",
	"apple-mail-ios": "Apple Mail on iOS",
	"gmail-web": "Gmail on the web",
	"gmail-ios": "Gmail for iOS",
	"gmail-android": "Gmail for Android",
	"gmail-non-google-account": "the Gmail apps with non-Google accounts",
	"outlook-windows-classic": "classic Outlook for Windows",
	"outlook-windows-new": "new Outlook for Windows",
	"outlook-web": "Outlook.com",
	"outlook-macos": "Outlook for Mac",
	"outlook-ios": "Outlook for iOS",
	"outlook-android": "Outlook for Android",
	yahoo: "Yahoo Mail",
	aol: "AOL Mail",
	"samsung-email": "Samsung Email",
	thunderbird: "Thunderbird",
} as const satisfies Record<ClientId, string>;

export const GMAIL_GOOGLE_ACCOUNT_CLIENTS = [
	"gmail-web",
	"gmail-ios",
	"gmail-android",
] as const satisfies readonly ClientId[];

export const listClients = (clients: readonly ClientId[]): string => {
	const names = clients.map((client) => CLIENT_NAMES[client]);
	if (names.length < 3) return names.join(" and ");
	return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};
