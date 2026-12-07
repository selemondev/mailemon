import { describe, expect, it } from "bun:test";

import { parseCommand } from "../../src/cli/args.ts";

describe("parseCommand", () => {
	it("reads dev options with defaults", () => {
		expect(parseCommand(["dev"])).toEqual({
			name: "dev",
			dir: "emails",
			port: 3000,
			colorScheme: "designed",
		});
		expect(parseCommand(["dev", "--dir", "mail", "--port", "4100"])).toEqual({
			name: "dev",
			dir: "mail",
			port: 4100,
			colorScheme: "designed",
		});
	});

	it("rejects a port outside 1 to 65535 and an unknown colour scheme", () => {
		expect(() => parseCommand(["dev", "--port", "0"])).toThrow("--port");
		expect(() => parseCommand(["dev", "--port", "3k"])).toThrow("--port");
		expect(() => parseCommand(["check", "--color-scheme", "dim"])).toThrow(
			"--color-scheme",
		);
	});

	it("shows help with exit code 1 for a missing or unknown command", () => {
		expect(parseCommand([])).toEqual({ name: "help", exitCode: 1 });
		expect(parseCommand(["serve"])).toEqual({ name: "help", exitCode: 1 });
		expect(parseCommand(["dev", "--help"])).toEqual({
			name: "help",
			exitCode: 0,
		});
	});

	it("maps check and export options", () => {
		expect(parseCommand(["check", "--dir", "mail"])).toEqual({
			name: "check",
			dir: "mail",
			colorScheme: "designed",
		});
		expect(parseCommand(["export", "--extension", ".blade.php"])).toEqual({
			name: "export",
			options: {
				dir: "emails",
				out: "out",
				extension: "blade.php",
				plainText: false,
				minify: false,
				colorScheme: "designed",
			},
		});
	});
});
