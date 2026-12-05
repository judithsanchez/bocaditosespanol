#!/usr/bin/env node
// Compile only the accounting library; never construct a provider or load an API key.
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const root = resolve(__dirname, '..');
const build = resolve(root, 'logs/claude/.build');

async function main() {
	const command = process.argv[2];
	if (!['stats', 'balance'].includes(command))
		throw new Error('Use npm run ai:stats or npm run ai:balance -- <USD>.');
	execFileSync(
		process.execPath,
		[
			resolve(root, 'node_modules/typescript/bin/tsc'),
			'--strict',
			'--target',
			'ES2022',
			'--module',
			'commonjs',
			'--moduleResolution',
			'node',
			'--esModuleInterop',
			'--skipLibCheck',
			'--rootDir',
			root,
			'--outDir',
			build,
			resolve(root, 'lib/ai/usage.ts'),
		],
		{ cwd: root, stdio: 'pipe' },
	);
	const { UsageLedger, summarize } = require(resolve(build, 'lib/ai/usage.js'));
	const ledger = new UsageLedger(resolve(root, 'logs/claude'));
	if (command === 'balance') {
		const amount = process.argv[3];
		if (!amount || !/^\d+(?:\.\d{1,6})?$/.test(amount) || !Number.isFinite(Number(amount))) {
			throw new Error('Supply a nonnegative USD credit balance, e.g. npm run ai:balance -- 10.00');
		}
		await ledger.balance(Number(amount));
	}
	const data = await ledger.read();
	const report = summarize(data.events, data.invalidLines);
	if (process.argv.includes('--json')) {
		console.log(JSON.stringify(report, null, 2));
		return;
	}
	const money = (n) => (n === null || n === undefined ? 'unknown' : `$${n.toFixed(6)}`);
	console.log('Claude usage — local project estimates, not live account billing');
	console.log(
		`Reported credit: ${money(report.balance?.reportedUsd)} (${report.balance?.reportedAt ?? 'not configured'})`,
	);
	console.log(`Estimated remaining: ${money(report.balance?.estimatedRemainingUsd)}`);
	console.log(
		`Recorded spend: ${money(report.total.estimatedUsd)}; calls with unknown cost: ${report.total.unknownCharges}`,
	);
	console.log(
		`Attempts: ${report.total.attempts}; responses: ${report.total.responses}; errors: ${report.total.errors}; pending: ${report.total.pending}`,
	);
	console.log(
		`Retries: ${report.total.retries}; invalid outputs: ${report.total.validationFailures}; reused results: ${report.total.reusedResults}`,
	);
	console.log(
		`Tokens: ${report.total.input} uncached input / ${report.total.output} output / ${report.total.cacheRead} cache read / ${report.total.cacheWrite} cache write`,
	);
	for (const [label, groups] of [
		['Operation', report.byOperation],
		['Model', report.byModel],
		['Prompt version', report.byPromptVersion],
	]) {
		if (Object.keys(groups).length) {
			console.log(label);
			console.table(
				Object.entries(groups).map(([name, r]) => ({
					name,
					attempts: r.attempts,
					estimatedUSD: money(r.estimatedUsd),
					retries: r.retries,
					invalidOutputs: r.validationFailures,
					costPerAcceptedOutput: money(
						r.acceptedOutputs && !r.unknownCharges ? r.estimatedUsd / r.acceptedOutputs : null,
					),
					averageMs:
						r.responses + r.errors ? Math.round(r.durationMs / (r.responses + r.errors)) : null,
				})),
			);
		}
	}
	if (report.invalidLines || report.integrityIssues)
		console.log('Log integrity is incomplete; remaining credit is unknown.');
	console.log(
		'Other API keys, Console usage, purchases, expiration and unobserved charges are not included.',
	);
}

main().catch((error) => {
	// Never dump compiler/stdout buffers, environment or arbitrary filesystem errors.
	const safe = ['Use npm run', 'Supply a nonnegative', 'USAGE_LOG_UNREADABLE'];
	console.error(
		safe.some((prefix) => error.message?.startsWith(prefix))
			? error.message
			: 'Usage command failed; check local dependencies and log-directory permissions.',
	);
	process.exitCode = 1;
});
