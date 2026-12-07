import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

interface RunnerResult {
	medianMs: number;
	minMs: number;
	maxMs: number;
	htmlBytes: number;
	coldMs: number;
}

interface Measurement extends RunnerResult {
	email: string;
	tool: string;
}

const STARTERS = [
	"welcome",
	"magic-link",
	"password-reset",
	"two-factor-code",
	"receipt",
	"invoice",
];

const SHARED_EMAILS = ["welcome", "invite"];

const folder = fileURLToPath(new URL(".", import.meta.url));

const runner = (file: string) =>
	fileURLToPath(new URL(`runners/${file}`, import.meta.url));

const run = async (command: string[], cwd = folder): Promise<string> => {
	const child = Bun.spawn(command, { cwd, stdout: "pipe", stderr: "inherit" });
	const output = await new Response(child.stdout).text();
	if ((await child.exited) !== 0)
		throw new Error(`${command.join(" ")} exited with ${child.exitCode}`);
	return output;
};

const measureWith = async (
	tool: string,
	email: string,
	command: string[],
): Promise<Measurement> => {
	process.stdout.write(`  ${tool.padEnd(26)} ${email}\n`);
	const lines = (await run(command)).trim().split("\n");
	const result: RunnerResult = JSON.parse(lines.at(-1)!);
	return { ...result, email, tool };
};

const milliseconds = (value: number): string =>
	value < 1 ? value.toFixed(3) : value.toFixed(2);

const tableOf = (measurements: Measurement[]): string =>
	[
		"| Email | Tool | Median (ms) | Fastest round (ms) | Slowest round (ms) | Cold start to first email (ms) | HTML (KB) |",
		"|---|---|---|---|---|---|---|",
		...measurements.map(
			(entry) =>
				`| ${entry.email} | ${entry.tool} | ${milliseconds(entry.medianMs)} | ${milliseconds(entry.minMs)} | ${milliseconds(entry.maxMs)} | ${entry.coldMs.toFixed(0)} | ${(entry.htmlBytes / 1024).toFixed(1)} |`,
		),
	].join("\n");

if (!existsSync(new URL("node_modules", import.meta.url))) {
	process.stdout.write(
		"Installing React Email and Maizzle for the benchmark\n",
	);
	await run(["bun", "install"]);
}
if (
	!existsSync(new URL("../packages/mailemon/dist/index.js", import.meta.url))
) {
	process.stdout.write("Building mailemon\n");
	await run(
		["bun", "run", "build"],
		fileURLToPath(new URL("..", import.meta.url)),
	);
}

process.stdout.write(`Node ${await run(["node", "--version"])}`);
const measurements: Measurement[] = [];
for (const email of SHARED_EMAILS) {
	measurements.push(
		await measureWith("Mailemon compiled", email, [
			"node",
			runner("mailemon.mjs"),
			email,
			"compiled",
		]),
		await measureWith("React Email", email, [
			"node",
			runner("react-email.mjs"),
			email,
		]),
		await measureWith("Mailemon runtime pipeline", email, [
			"node",
			runner("mailemon.mjs"),
			email,
			"runtime",
		]),
		await measureWith("Maizzle", email, ["node", runner("maizzle.mjs"), email]),
	);
}
for (const starter of STARTERS) {
	const email = `starter ${starter}`;
	measurements.push(
		await measureWith("Mailemon compiled", email, [
			"node",
			runner("mailemon.mjs"),
			`starter-${starter}`,
			"compiled",
		]),
		await measureWith("Mailemon runtime pipeline", email, [
			"node",
			runner("mailemon.mjs"),
			`starter-${starter}`,
			"runtime",
		]),
	);
}

await writeFile(
	new URL("results.json", import.meta.url),
	`${JSON.stringify(measurements, null, 2)}\n`,
);
process.stdout.write(`\n${tableOf(measurements)}\n`);
