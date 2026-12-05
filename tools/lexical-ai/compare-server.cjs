// Start prepares an in-memory snapshot only. POST /run starts the explicitly authorized comparison.
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const root = resolve(__dirname, '../..');
const build = resolve(root, 'logs/lexical-ai/.build');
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
		'--resolveJsonModule',
		'--skipLibCheck',
		'--rootDir',
		root,
		'--outDir',
		build,
		resolve(__dirname, 'prepare.ts'),
	],
	{ stdio: 'inherit' },
);
const { planIdentityRecovery } = require(resolve(build, 'lib/pipelines/lexical-ai/planning.js'));
const { validateIdentityInput, validateIdentityRecovery } = require(
	resolve(build, 'lib/ai/lexical/validation.js'),
);
const { identityRequest } = require(resolve(build, 'lib/ai/lexical/requests.js'));
const { IDENTITY_RECOVERY_PROMPT } = require(resolve(build, 'lib/ai/lexical/identity-prompt.js'));
const { TrackedClaudeClient } = require(resolve(build, 'lib/ai/TrackedClaudeClient.js'));
const { UsageLedger, tokenUsage, estimateCost } = require(resolve(build, 'lib/ai/usage.js'));
const { runCodex } = require('./codex-identity.cjs');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const models = ['claude-sonnet-5-5', 'claude-opus-5-5', 'gpt-6.1-sol'];
const data = {
	state: 'preparing',
	prompt: IDENTITY_RECOVERY_PROMPT,
	input: null,
	results: models.map((model) => ({ model, state: 'waiting' })),
	commit: null,
};
let started = false;
async function prepare() {
	const r = await fetch('http://127.0.0.1:4318/api/process', {
		method: 'POST',
		headers: { Origin: 'http://127.0.0.1:4318', 'X-Song-Inspector': '1' },
		body: '{}',
	});
	if (!r.ok) throw Error('SOURCE_UNAVAILABLE');
	const song = await r.json();
	const batches = planIdentityRecovery(song.clarification, song.source);
	if (batches.length !== 1 || batches[0].items.length !== 18)
		throw Error('EXPECTED_18_WORD_SNAPSHOT');
	data.input = validateIdentityInput(batches[0]);
	data.state = 'ready';
}
async function run() {
	// Enforce the owner's commit/push-before-run requirement, not just a UI promise.
	if (git('status', '--porcelain')) throw Error('WORKTREE_NOT_CLEAN');
	const head = git('rev-parse', 'HEAD');
	if (git('branch', '--show-current') !== 'master' || git('rev-parse', '@{upstream}') !== head)
		throw Error('PUSH_REQUIRED');
	data.commit = head;
	const client = new TrackedClaudeClient(
		new UsageLedger(),
		process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_CODE,
	);
	data.state = 'running';
	const runId = randomUUID();
	for (const result of data.results.slice(0, 2)) {
		result.state = 'running';
		const start = performance.now();
		try {
			const answer = await client.request(
				identityRequest(data.input, result.model),
				{
					runId,
					operation: 'diagnostic',
					attempt: 1,
					items: data.input.items.length,
					promptVersion: 'identity-recovery-v2',
				},
				(message) => {
					result.usage = tokenUsage(message.usage);
					result.estimatedUsd = estimateCost(message.model, result.usage);
					result.actualModel = message.model;
					if (message.stop_reason !== 'end_turn') throw Error('INCOMPLETE_OUTPUT');
					const raw = JSON.parse(
						message.content
							.filter((b) => b.type === 'text')
							.map((b) => b.text)
							.join(''),
					);
					// Preserve inspectable structured response in memory, even if semantics fail.
					result.output = raw;
					return validateIdentityRecovery(data.input, raw);
				},
				{ timeoutMs: 240000 },
			);
			result.output = answer.value;
			result.attemptId = answer.attemptId;
			result.state = 'complete';
		} catch (error) {
			result.state = 'failed';
			result.error = error.code || 'INVALID_OUTPUT_OR_REQUEST';
		}
		result.durationMs = Math.round(performance.now() - start);
		console.log(
			JSON.stringify({
				model: result.model,
				state: result.state,
				durationMs: result.durationMs,
				estimatedUsd: result.estimatedUsd ?? null,
			}),
		);
	}
	const local = data.results[2];
	local.state = 'running';
	Object.assign(
		local,
		await runCodex(
			data.input,
			IDENTITY_RECOVERY_PROMPT,
			identityRequest(data.input, models[0]).output_config.format.schema,
			validateIdentityRecovery,
		),
	);
	data.state = 'finished';
	console.log('Identity comparison finished.');
}
const server = createServer((req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	res.setHeader(
		'Content-Security-Policy',
		"default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'",
	);
	const send = (code, value) => {
		res.writeHead(code, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify(value));
	};
	if (req.headers.host !== '127.0.0.1:4323') return send(403, { error: 'LOCAL_ONLY' });
	if (req.method === 'POST' && req.url === '/run') {
		if (
			req.headers.origin !== 'http://127.0.0.1:4323' ||
			req.headers['x-identity-comparison'] !== '1'
		)
			return send(403, { error: 'LOCAL_ONLY' });
		if (started || data.state !== 'ready') return send(409, { error: 'NOT_READY_OR_ALREADY_RUN' });
		started = true;
		run().catch((error) => {
			data.state = 'failed';
			data.error = ['WORKTREE_NOT_CLEAN', 'PUSH_REQUIRED'].includes(error.message)
				? error.message
				: 'RUN_CONFIGURATION_FAILED';
		});
		return send(202, { started: true });
	}
	if (req.method !== 'GET') return send(405, { error: 'METHOD' });
	if (req.url === '/data') return send(200, data);
	const files = {
		'/': ['compare.html', 'text/html'],
		'/compare.js': ['compare.js', 'text/javascript'],
		'/compare.css': ['compare.css', 'text/css'],
	};
	const file = files[req.url];
	if (!file) return send(404, { error: 'NOT_FOUND' });
	res.setHeader('Content-Type', file[1]);
	res.end(readFileSync(resolve(__dirname, file[0])));
});
server.listen(4323, '127.0.0.1', () => {
	console.log('Identity comparison: http://127.0.0.1:4323/ — preparation only');
	prepare().catch(() => {
		data.state = 'failed';
		data.error = 'INPUT_PREPARATION_FAILED';
	});
});
