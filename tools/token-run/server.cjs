const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const net = require('node:net');
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/token-run/.build');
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
		resolve(__dirname, 'worker.ts'),
	],
	{ stdio: 'inherit' },
);
const worker = require(resolve(build, 'tools/token-run/worker.js'));
const { zodOutputFormat } = require('@anthropic-ai/sdk/helpers/zod');
const local = require('./local-ai.cjs');
const database = new worker.DictionaryRepository(worker.createDictionaryClient(root));
const { createStore, digest } = require('./store.cjs');
const identityCache = require('./identity-cache.cjs');
const store = createStore(resolve(root, '.local/token-runs'));
const origin = 'http://127.0.0.1:4325';
let state = {
	stage: 'idle',
	detail: 'Enter an LRCLIB record ID or paste lyrics.',
	result: null,
	metrics: [],
};
let running = false;
store
	.read('last-result')
	.then((saved) => {
		if (saved && state.stage === 'idle') {
			try {
				state = {
					stage: 'complete',
					detail: 'Restored previous result',
					result: {
						result: worker.tokenRunResultSchema.parse(saved.result),
						database: saved.database,
					},
					metrics: [],
					provider: saved.provider,
				};
			} catch {}
		}
	})
	.catch(() => {});
async function ai(kind, input) {
	const identity = kind === 'identity';
	const prompt = identity ? worker.IDENTITY_RECOVERY_PROMPT : worker.LEXICAL_REVIEW_PROMPT;
	const schema = identity ? worker.identityRecoveryOutputSchema : worker.lexicalReviewOutputSchema;
	const validate = identity ? worker.validateIdentityRecovery : worker.validateLexicalReview;
	const cacheKey = digest({ contract: 'token-run-v1', kind, prompt, input });
	const cached = await store.read(cacheKey);
	if (cached) {
		try {
			const output = validate(input, cached.output);
			state.metrics.push({ kind, reused: true, provider: cached.provider });
			return output;
		} catch {}
	}
	// Reuse lexical reviews across songs independent of batch IDs.
	if (!identity) {
		const rows = [];
		const missing = [];
		for (const item of input.items) {
			const k = digest({
				prompt,
				item: { ...item, target: { ...item.target, targetId: 'stable' } },
			});
			const hit = await store.read(k);
			if (hit) {
				try {
					const out = validate(
						{ ...input, items: [item] },
						{ items: [{ ...hit.output, targetId: item.target.targetId }] },
					);
					rows.push(out.items[0]);
					continue;
				} catch {}
			}
			missing.push(item);
		}
		if (!missing.length) {
			state.metrics.push({ kind, reused: true, items: rows.length });
			return validate(input, {
				items: input.items.map((i) => rows.find((r) => r.targetId === i.target.targetId)),
			});
		}
		const narrowed = { ...input, items: missing };
		const response = await local.call(narrowed, prompt, zodOutputFormat(schema).schema, validate);
		state.metrics.push({
			kind,
			reused: false,
			provider: response.provider,
			durationMs: response.durationMs,
			state: response.state,
		});
		if (response.state !== 'complete') throw Error('AI_UNAVAILABLE');
		for (const output of response.output.items) {
			rows.push(output);
			const item = missing.find((i) => i.target.targetId === output.targetId);
			if (
				output.outcome === 'PROPOSALS' &&
				!output.flags.length &&
				!output.additionalLookupTargets.length
			)
				await store.write(
					digest({ prompt, item: { ...item, target: { ...item.target, targetId: 'stable' } } }),
					{ output, provider: response.provider },
				);
		}
		const output = validate(input, {
			items: input.items.map((i) => rows.find((r) => r.targetId === i.target.targetId)),
		});
		await store.write(cacheKey, { output, provider: response.provider });
		return output;
	}
	const rows = [],
		missing = [];
	for (const item of input.items) {
		const saved = await store.read(identityCache.key(prompt, item));
		if (saved)
			try {
				rows.push(
					validate(
						{ ...input, items: [item] },
						{ items: [identityCache.rebind(saved.output, item)] },
					).items[0],
				);
				continue;
			} catch {}
		missing.push(item);
	}
	if (missing.length) {
		const response = await local.call(
			{ ...input, items: missing },
			prompt,
			zodOutputFormat(schema).schema,
			validate,
		);
		state.metrics.push({
			kind,
			reused: false,
			provider: response.provider,
			durationMs: response.durationMs,
			state: response.state,
			items: missing.length,
		});
		if (response.state !== 'complete') throw Error('AI_UNAVAILABLE');
		for (const output of response.output.items) {
			rows.push(output);
			const item = missing.find((i) => i.itemId === output.itemId);
			await store.write(identityCache.key(prompt, item), {
				output,
				provider: response.provider,
			});
		}
	} else state.metrics.push({ kind, reused: true, items: rows.length });
	const output = validate(input, {
		items: input.items.map((i) => rows.find((r) => r.itemId === i.itemId)),
	});
	await store.write(cacheKey, { output, provider: await local.provider() });
	return output;
}
async function run(request) {
	running = true;
	state = { stage: 'loading', detail: 'Loading song', result: null, metrics: [] };
	try {
		// Database-only runs need no model authentication.
		state.provider = 'Codex GPT 6.2 Astra low';
		let source;
		if (typeof request.lyrics === 'string' && request.lyrics.trim())
			source = worker.sourceInputSchema.parse({
				text: request.lyrics,
				segmentationVersion: 'admin-lines-v1',
				passages: [{ start: 0, end: request.lyrics.length }],
			});
		else {
			if (!Number.isSafeInteger(request.recordId) || request.recordId < 1)
				throw Error('INVALID_RECORD_ID');
			const res = await fetch('https://lrclib.net/api/get/' + request.recordId, {
				signal: AbortSignal.timeout(20000),
				redirect: 'error',
			});
			if (!res.ok) throw Error('SOURCE_UNAVAILABLE');
			const text = await res.text();
			if (text.length > 2000000) throw Error('SOURCE_TOO_LARGE');
			const record = worker.catalogueRecordSchema.parse(JSON.parse(text));
			if (record.id !== request.recordId) throw Error('SOURCE_MISMATCH');
			source = worker.lrclibSourceInput(record).source;
			await new worker.LrclibSongRepository(database.client).save(record);
		}
		const routed = await require('./routing.cjs').route(source);
		state.routing = routed.decisions;
		const result = await worker.processTokensWithDictionary(
			root,
			routed.source,
			{
				identity: (i) => ai('identity', i),
				cachedIdentity: async (input) => {
					const rows = [];
					for (const item of input.items) {
						const hit = await store.read(identityCache.key(worker.IDENTITY_RECOVERY_PROMPT, item));
						if (hit)
							try {
								rows.push(
									worker.validateIdentityRecovery(
										{ ...input, items: [item] },
										{ items: [identityCache.rebind(hit.output, item)] },
									).items[0],
								);
							} catch {}
					}
					if (rows.length)
						state.metrics.push({ kind: 'identity', reused: true, items: rows.length });
					return rows;
				},
				lexical: (i) => ai('lexical', i),
				progress: (stage, detail) => Object.assign(state, { stage, detail }),
				readCache: async () => {
					const c = await store.read('dictionary-v1');
					return c && Date.now() - c.savedAt < 7 * 86400000 ? c.rows : null;
				},
				writeCache: (rows) => store.write('dictionary-v1', { savedAt: Date.now(), rows }),
			},
			database,
		);
		state.result = result;
		state.stage = 'complete';
		state.detail = result.result.state;
		// Snapshot contains reconciled words and provenance, not original lyrics/sentences.
		await store.write('last-result', {
			result: result.result,
			database: result.database,
			metrics: state.metrics,
			provider: state.provider,
		});
	} catch (e) {
		state.diagnostic = e?.issues
			? e.issues.map((i) => ({ path: i.path.join('.'), code: i.code }))
			: { code: e?.code ?? e?.name ?? 'ERROR' };
		state.stage = 'failed';
		state.detail = [
			'INVALID_RECORD_ID',
			'SOURCE_UNAVAILABLE',
			'SOURCE_MISMATCH',
			'SOURCE_TOO_LARGE',
		].includes(e.message)
			? e.message
			: 'PROCESSING_FAILED';
	} finally {
		running = false;
	}
}
createServer(async (req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	res.setHeader(
		'Content-Security-Policy',
		"default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'",
	);
	const json = (code, value) => {
		res.writeHead(code, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify(value));
	};
	if (req.headers.host !== '127.0.0.1:4325') return json(403, { error: 'LOCAL_ONLY' });
	if (req.method === 'GET' && req.url === '/data') return json(200, state);
	if (req.method === 'POST' && req.url === '/run') {
		if (req.headers.origin !== origin || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		if (running) return json(409, { error: 'ALREADY_RUNNING' });
		let body = '';
		try {
			for await (const chunk of req) {
				body += chunk;
				if (Buffer.byteLength(body) > 200000) return json(413, { error: 'TOO_LARGE' });
			}
			const raw = JSON.parse(body);
			const request = worker.tokenRunRequestSchema.parse(
				typeof raw.lyrics === 'string' && raw.lyrics.trim()
					? { lyrics: raw.lyrics }
					: { recordId: raw.recordId },
			);
			void run(request);
			return json(202, { started: true });
		} catch {
			return json(400, { error: 'INVALID_INPUT' });
		}
	}
	const assets = {
		'/': ['index.html', 'text/html'],
		'/app.js': ['app.js', 'text/javascript'],
		'/style.css': ['style.css', 'text/css'],
	};
	const file = assets[req.url];
	if (req.method !== 'GET' || !file) return json(404, { error: 'NOT_FOUND' });
	res.setHeader('Content-Type', file[1]);
	res.end(readFileSync(resolve(__dirname, file[0])));
}).listen(4325, '127.0.0.1', () =>
	console.log('Token processing: ' + origin + ' — no AI on startup'),
);
