const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const net = require('node:net');
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/lexical-followup/.build');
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
		resolve(__dirname, 'followup.ts'),
	],
	{ stdio: 'inherit' },
);
const { prepareFollowup, runFinalLookups } = require(
	resolve(build, 'tools/lexical-ai/followup.js'),
);
const { validateLexicalReview } = require(resolve(build, 'lib/ai/lexical/validation.js'));
const { lexicalReviewOutputSchema } = require(
	resolve(build, 'lib/contracts/lexical-ai/review-output.js'),
);
const { zodOutputFormat } = require('@anthropic-ai/sdk/helpers/zod');
const { runCodex } = require('./codex-identity.cjs');
let data = { state: 'preparing', rows: [], counts: {}, aiResults: [] };
const started = new Set();
async function run(kind) {
	const batches = kind === 'targeted' ? data.targetedBatches : data.broadBatches;
	data.state = 'running ' + kind;
	for (const input of batches) {
		const row = { kind, state: 'running', input };
		data.aiResults.push(row);
		Object.assign(
			row,
			await runCodex(
				input,
				data.prompt,
				zodOutputFormat(lexicalReviewOutputSchema).schema,
				validateLexicalReview,
			),
		);
	}
	const newWords = data.aiResults
		.filter((r) => r.kind === kind && r.state === 'complete')
		.flatMap((r) => r.output.items.flatMap((i) => i.additionalLookupTargets.map((t) => t.lemma)));
	if (newWords.length) {
		data.state = 'final non-AI lookup';
		data.finalLookups = await runFinalLookups(newWords);
	}
	data.state = 'ready';
}
createServer((req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	res.setHeader(
		'Content-Security-Policy',
		"default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'",
	);
	const send = (code, obj) => {
		res.writeHead(code, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify(obj));
	};
	if (req.headers.host !== '127.0.0.1:4324') return send(403, { error: 'LOCAL_ONLY' });
	if (req.method === 'POST') {
		const kind =
			req.url === '/run-targeted' ? 'targeted' : req.url === '/run-broad' ? 'broad' : null;
		if (
			!kind ||
			req.headers.origin !== 'http://127.0.0.1:4324' ||
			req.headers['x-lexical-followup'] !== '1'
		)
			return send(403, { error: 'LOCAL_ONLY' });
		if (data.state !== 'ready' || started.has(kind))
			return send(409, { error: 'NOT_READY_OR_ALREADY_RUN' });
		started.add(kind);
		run(kind).catch(() => {
			data.state = 'failed';
			data.error = 'REVIEW_FAILED';
		});
		return send(202, { started: kind });
	}
	if (req.method !== 'GET') return send(405, { error: 'METHOD' });
	if (req.url === '/data') return send(200, data);
	const file = {
		'/': ['followup.html', 'text/html'],
		'/followup.js': ['followup.js', 'text/javascript'],
		'/followup.css': ['followup.css', 'text/css'],
	}[req.url];
	if (!file) return send(404, { error: 'NOT_FOUND' });
	res.setHeader('Content-Type', file[1]);
	res.end(readFileSync(resolve(__dirname, file[0])));
}).listen(4324, '127.0.0.1', () => {
	console.log('Recovery followup: http://127.0.0.1:4324/ — no AI on startup');
	prepareFollowup(root)
		.then((result) => {
			data = result;
			console.log(JSON.stringify({ state: data.state, counts: data.counts }));
		})
		.catch((error) => {
			data = { ...data, state: 'failed', error: 'PREPARATION_FAILED' };
			console.log(
				error?.name === 'ZodError'
					? 'Preparation contract validation failed'
					: 'Preparation failed',
			);
		});
});
