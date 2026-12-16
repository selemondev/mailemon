import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempDisposableSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { parseCommand } from "../../src/cli/args.ts";

describe("parseCommand", () => {
	it("finds SvelteKit templates for dev, check and export unless --dir selects another folder", () => {
		using project = mkdtempDisposableSync(join(tmpdir(), "mailemon-cli-"));
		const root = project.path;
		mkdirSync(join(root, "src/lib/emails"), { recursive: true });
		expect(parseCommand(["dev"], root)).toMatchObject({
			dir: "src/lib/emails",
		});
		expect(parseCommand(["check"], root)).toMatchObject({
			dir: "src/lib/emails",
		});
		expect(parseCommand(["export"], root)).toMatchObject({
			options: { dir: "src/lib/emails" },
		});
		expect(parseCommand(["check", "--dir", "emails"], root)).toMatchObject({
			dir: "emails",
		});
	});

	it("prefers emails over src/lib/emails and src/lib/emails over src/emails", () => {
		using project = mkdtempDisposableSync(join(tmpdir(), "mailemon-cli-"));
		const root = project.path;
		mkdirSync(join(root, "src/emails"), { recursive: true });
		expect(parseCommand(["check"], root)).toMatchObject({ dir: "src/emails" });
		mkdirSync(join(root, "src/lib/emails"), { recursive: true });
		expect(parseCommand(["check"], root)).toMatchObject({
			dir: "src/lib/emails",
		});
		mkdirSync(join(root, "emails"));
		expect(parseCommand(["check"], root)).toMatchObject({ dir: "emails" });
	});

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
