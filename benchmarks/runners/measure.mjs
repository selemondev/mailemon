export const PROPS = {
	welcome: { name: "Ada" },
	invite: {
		inviter: "Ada Lovelace",
		team: "Acme",
		acceptUrl: "https://acme.com/invite?id=42&ref=email",
		logoUrl: "https://acme.com/logo.png",
		helpUrl: "https://acme.com/help",
	},
};

const ROUNDS = 5;

export const measure = async (render, count) => {
	const first = await render();
	for (let index = 0; index < Math.min(count, 200); index++) await render();
	const rounds = [];
	for (let round = 0; round < ROUNDS; round++) {
		const start = performance.now();
		for (let index = 0; index < count; index++) await render();
		rounds.push((performance.now() - start) / count);
	}
	rounds.sort((left, right) => left - right);
	return {
		medianMs: rounds[Math.floor(ROUNDS / 2)],
		minMs: rounds[0],
		maxMs: rounds[ROUNDS - 1],
		htmlBytes: Buffer.byteLength(first),
	};
};

export const report = (result) => {
	process.stdout.write(`${JSON.stringify(result)}\n`);
};
