const { createServer } = require('node:http');
const { randomUUID } = require('node:crypto');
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
worker.requireLocalAdminRuntime(root);
const local = require('./local-ai.cjs').create(root, worker);
const database = new worker.DictionaryRepository(worker.createDictionaryClient(root));
const reviews = new worker.AdminTokenRunRepository(database);
const meanings = new worker.AdminMeaningRepository(database.client);
const tokens = new worker.AdminTokenBrowserRepository(database.client);
// Word lists for the cognate check, loaded once.
const cognateSources = {
	efllex: new worker.EnglishVocabularyService(
		new worker.ElelexService(resolve(root, 'logs/vocabulary/ELELex.tsv')),
		resolve(root, 'logs/vocabulary/EFLLex.tsv'),
	),
	cognet: new worker.CognetService(resolve(root, 'logs/vocabulary/CogNet-spa-eng.tsv')),
};
let reviewing = false;
const { createStore, digest } = require('./store.cjs');
const identityCache = require('./identity-cache.cjs');
const store = createStore(resolve(root, '.local/token-runs'));
const origin = 'http://127.0.0.1:4325';
const allowedOrigins = new Set([origin, 'http://127.0.0.1:4326', 'http://localhost:4326']);
const submissions = new Map();
let state = {
	stage: 'idle',
	detail: 'Enter an LRCLIB record ID or paste lyrics.',
	result: null,
	metrics: [],
};
let running = false;
let restoring = true;
store
	.read('last-result')
	.then((saved) => {
		if (saved && state.stage === 'idle') {
			try {
				state = {
					stage: saved.processingStage ?? 'complete',
					detail: saved.processingDetail ?? 'Restored words; translation status unknown',
					translation: saved.translation ?? null,
					result: {
						result: worker.tokenRunResultSchema.parse(saved.result),
						database: saved.database,
					},
					metrics: [],
					provider: saved.provider,
					runId: saved.runId ?? null,
					recordId: saved.recordId ?? null,
				};
			} catch {}
		}
	})
	.catch(() => {})
	.finally(() => {
		restoring = false;
	});
async function ai(kind, input) {
	const identity = kind === 'identity';
	const prompt = identity ? worker.identityRecoveryPrompt() : worker.lexicalReviewPrompt();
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
		const response = await local.call(kind, narrowed);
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
		const response = await local.call(kind, { ...input, items: missing });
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
async function run(request, runId) {
	let runLog;
	running = true;
	state = {
		stage: 'loading',
		detail: 'Loading song',
		result: null,
		metrics: [],
		runId,
		recordId: request.recordId ?? null,
	};
	let translationJob;
	try {
		runLog = require('./run-log.cjs').createRunLog(root, runId, request.recordId);
		// Song translation and token AI stages use the Claude Messages API.
		state.provider = worker.LEXICAL_AI_PROVIDER;
		let source;
		let sourceRevision;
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
			const song = await new worker.LrclibSongRepository(database.client).save(
				record,
				request.youtubeVideoId,
			);
			sourceRevision = await new worker.AdminLyricRepository(database.client).save(song.id, source);
			await new worker.AdminLyricTimingRepository(database.client).save(
				sourceRevision.id,
				record.syncedLyrics,
			);
		}
		if (sourceRevision) {
			// Settle independently so lexical failure cannot discard a successful translation.
			translationJob = require('../admin-translation/execute.cjs')
				.translateSong(root, worker.translationWorker, null, sourceRevision)
				.then(
					(result) => ({ result }),
					() => ({ error: 'TRANSLATION_FAILED' }),
				);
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
						const hit = await store.read(identityCache.key(worker.identityRecoveryPrompt(), item));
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
				progress: (stage, detail) => {
					runLog.progress(stage);
					Object.assign(state, { stage, detail });
				},
				readCache: async () => {
					const c = await store.read('dictionary-v1');
					return c && Date.now() - c.savedAt < 7 * 86400000 ? c.rows : null;
				},
				writeCache: (rows) => store.write('dictionary-v1', { savedAt: Date.now(), rows }),
			},
			database,
		);
		if (sourceRevision)
			await reviews.save(runId, sourceRevision.id, {
				result: result.result,
				errors: result.errors,
				occurrences: result.source.occurrences.map((o) => {
					const sentence = result.source.sentences.find((s) => s.sentenceId === o.sentenceId);
					return {
						occurrenceId: o.occurrenceId,
						start: o.sourceStart,
						end: o.sourceEnd,
						sentenceStart: sentence.start,
						sentenceEnd: sentence.end,
					};
				}),
			});
		// Word levels are display hints; a failure here never fails the processed song.
		await worker
			.assignWordLevels(
				database.client,
				new worker.ElelexService(resolve(root, 'logs/vocabulary/ELELex.tsv')),
			)
			.catch(() => runLog.progress('word-levels-failed'));
		// Cognate flags fill only unchecked words. Never fails the song.
		await worker
			.assignCognates(database.client, cognateSources)
			.catch(() => runLog.progress('cognates-failed'));
		state.result = result;
		state.stage = 'complete';
		state.detail = result.result.state;
		// Snapshot contains reconciled words and provenance, not original lyrics/sentences.
		await store.write('last-result', {
			result: result.result,
			database: result.database,
			metrics: state.metrics,
			provider: state.provider,
			runId: state.runId,
			recordId: state.recordId,
			processingStage: translationJob ? 'interrupted' : state.stage,
			processingDetail: translationJob
				? 'Words saved; translation completion not recorded'
				: state.detail,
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
		if (translationJob) {
			const tokenStage = state.stage;
			const tokenDetail = state.detail;
			state.stage = 'translating';
			state.detail = 'Waiting for saved song translations';
			const outcome = await translationJob;
			state.translation = outcome.result ?? { status: 'FAILED' };
			state.stage = tokenStage;
			state.detail = tokenDetail;
			if (outcome.error || outcome.result.status === 'FAILED') {
				state.stage = 'failed';
				state.detail = 'Translation failed; saved token results are preserved';
			} else if (tokenStage === 'complete') {
				state.detail = 'Words processed; translations saved (' + outcome.result.status + ')';
			}
		}
		try {
			const saved = await store.read('last-result');
			if (saved?.runId === runId)
				await store.write('last-result', {
					...saved,
					processingStage: state.stage,
					processingDetail: state.detail,
					translation: state.translation ?? null,
				});
		} catch {
			state.logError = 'PROCESSING_STATUS_WRITE_FAILED';
		}
		try {
			runLog?.finish(state);
		} catch {
			state.logError = 'PROCESSING_LOG_WRITE_FAILED';
			console.error('Processing log write failed for run ' + runId);
		}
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
	const requestOrigin = req.headers.origin;
	if (requestOrigin && !allowedOrigins.has(requestOrigin))
		return json(403, { error: 'LOCAL_ONLY' });
	if (requestOrigin) {
		res.setHeader('Access-Control-Allow-Origin', requestOrigin);
		res.setHeader('Vary', 'Origin');
	}
	if (
		req.method === 'OPTIONS' &&
		(req.url === '/dictionary/meanings' ||
			req.url === '/run' ||
			/^\/(reviews|songs)\/[0-9a-f-]{36}(\/level|\/translation|\/timing)?$/.test(req.url))
	) {
		if (
			!allowedOrigins.has(requestOrigin) ||
			req.headers['access-control-request-method'] !== 'POST'
		)
			return json(403, { error: 'LOCAL_ONLY' });
		const headers = String(req.headers['access-control-request-headers'] ?? '')
			.toLowerCase()
			.split(',')
			.map((h) => h.trim())
			.filter(Boolean);
		if (headers.some((h) => !['content-type', 'x-token-run', 'x-idempotency-key'].includes(h)))
			return json(403, { error: 'LOCAL_ONLY' });
		res.setHeader('Access-Control-Allow-Methods', 'POST');
		res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Token-Run, X-Idempotency-Key');
		res.writeHead(204);
		return res.end();
	}

	const meaningUrl = new URL(req.url, origin);
	if (req.method === 'GET' && meaningUrl.pathname === '/tokens') {
		try {
			const params = Object.fromEntries(meaningUrl.searchParams);
			if ([...meaningUrl.searchParams].length !== Object.keys(params).length)
				return json(400, { error: 'INVALID_QUERY' });
			if ('form' in params) {
				if (Object.keys(params).length !== 1 || !params.form || params.form.length > 200)
					return json(400, { error: 'INVALID_FORM' });
				return json(200, await tokens.detail(params.form));
			}
			return json(200, await tokens.list(params));
		} catch {
			return json(400, { error: 'TOKENS_UNAVAILABLE' });
		}
	}

	if (req.method === 'GET' && meaningUrl.pathname === '/dictionary/meanings') {
		const form = meaningUrl.searchParams.get('form');
		if (!form || form.length > 200 || [...meaningUrl.searchParams.keys()].some((k) => k !== 'form'))
			return json(400, { error: 'INVALID_FORM' });
		try {
			return json(200, await meanings.read(form));
		} catch {
			return json(503, { error: 'MEANINGS_UNAVAILABLE' });
		}
	}
	if (req.method === 'POST' && req.url === '/dictionary/meanings') {
		if (!allowedOrigins.has(requestOrigin) || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		let body = '';
		try {
			for await (const chunk of req) {
				body += chunk;
				if (Buffer.byteLength(body) > 10000) return json(413, { error: 'TOO_LARGE' });
			}
			const decision = worker.meaningDecisionSchema.parse(JSON.parse(body));
			if (running || reviewing) return json(409, { error: 'BUSY' });
			reviewing = true;
			try {
				await meanings.decide(decision);
				return json(200, { saved: true });
			} finally {
				reviewing = false;
			}
		} catch {
			return json(400, { error: 'MEANING_NOT_SAVED' });
		}
	}
	const levelMatch = /^\/songs\/([0-9a-f-]{36})\/level$/.exec(req.url);
	if (req.method === 'POST' && levelMatch) {
		if (!allowedOrigins.has(requestOrigin) || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		let body = '';
		try {
			for await (const chunk of req) {
				body += chunk;
				if (Buffer.byteLength(body) > 1000) return json(413, { error: 'TOO_LARGE' });
			}
			return json(200, await reviews.setLevel(levelMatch[1], JSON.parse(body)));
		} catch {
			return json(400, { error: 'LEVEL_NOT_SAVED' });
		}
	}
	// Owner-set lyric delay, applied to cues when the song is published.
	const timingMatch = /^\/songs\/([0-9a-f-]{36})\/timing$/.exec(req.url);
	if (req.method === 'POST' && timingMatch) {
		if (!allowedOrigins.has(requestOrigin) || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		let body = '';
		try {
			for await (const chunk of req) {
				body += chunk;
				if (Buffer.byteLength(body) > 1000) return json(413, { error: 'TOO_LARGE' });
			}
			return json(200, await reviews.setTimingOffset(timingMatch[1], JSON.parse(body)));
		} catch {
			return json(400, { error: 'TIMING_NOT_SAVED' });
		}
	}
	// Owner accepts the newest NEEDS_REVIEW translation so sync:learner may publish it.
	const acceptMatch = /^\/songs\/([0-9a-f-]{36})\/translation$/.exec(req.url);
	if (req.method === 'POST' && acceptMatch) {
		if (!allowedOrigins.has(requestOrigin) || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		let body = '';
		try {
			for await (const chunk of req) {
				body += chunk;
				if (Buffer.byteLength(body) > 1000) return json(413, { error: 'TOO_LARGE' });
			}
			return json(200, await reviews.acceptTranslation(acceptMatch[1], JSON.parse(body)));
		} catch (e) {
			return json(e.message === 'STALE_RUN' ? 409 : 400, { error: 'TRANSLATION_NOT_ACCEPTED' });
		}
	}
	const reviewMatch = /^\/reviews\/([0-9a-f-]{36})$/.exec(req.url);
	if (req.method === 'GET' && (req.url === '/reviews' || reviewMatch)) {
		try {
			return json(
				200,
				reviewMatch
					? await reviews.read(reviewMatch[1])
					: worker.reviewListSchema.parse(await reviews.list()),
			);
		} catch {
			return json(503, { error: 'REVIEW_UNAVAILABLE' });
		}
	}
	if (req.method === 'POST' && reviewMatch) {
		if (!allowedOrigins.has(requestOrigin) || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		let body = '';
		try {
			for await (const chunk of req) {
				body += chunk;
				if (Buffer.byteLength(body) > 10000) return json(413, { error: 'TOO_LARGE' });
			}
			const decision = worker.reviewDecisionSchema.parse(JSON.parse(body));
			if (running || reviewing) return json(409, { error: 'BUSY' });
			reviewing = true;
			try {
				const updated = await reviews.decide(reviewMatch[1], decision);
				if (state.runId === updated.runId && state.result) {
					state.result.result = updated.result;
					state.detail = updated.result.state;
					const saved = await store.read('last-result');
					if (saved?.runId === updated.runId)
						await store.write('last-result', { ...saved, result: updated.result });
				}
				return json(200, updated);
			} finally {
				reviewing = false;
			}
		} catch (e) {
			return json(e.message === 'STALE_RUN' ? 409 : 400, {
				error: [
					'STALE_RUN',
					'WORD_NOT_FOUND',
					'TARGET_NOT_READY',
					'SOURCE_CONTEXT_UNAVAILABLE',
				].includes(e.message)
					? e.message
					: 'REVIEW_NOT_SAVED',
			});
		}
	}
	if (req.method === 'GET' && req.url === '/status')
		return json(
			200,
			worker.tokenRunStatusSchema.parse({
				running: running || restoring,
				runId: state.runId ?? null,
				recordId: state.recordId ?? null,
				stage: restoring ? 'restoring' : state.stage,
				detail: restoring ? 'Restoring previous result' : state.detail,
				resultState: state.result?.result?.state ?? null,
				counts: state.result?.result?.counts ?? null,
			}),
		);
	if (req.method === 'GET' && req.url === '/data') return json(200, state);
	if (req.method === 'POST' && req.url === '/run') {
		if (!allowedOrigins.has(req.headers.origin) || req.headers['x-token-run'] !== '1')
			return json(403, { error: 'LOCAL_ONLY' });
		if (restoring) return json(409, { error: 'RESTORING' });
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
					: { recordId: raw.recordId, youtubeVideoId: raw.youtubeVideoId },
			);
			const key = req.headers['x-idempotency-key'];
			if (
				key !== undefined &&
				(typeof key !== 'string' ||
					!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key))
			)
				return json(400, { error: 'INVALID_INPUT' });
			const fingerprint = digest(request);
			const prior = key ? submissions.get(key) : null;
			if (prior) {
				if (prior.fingerprint !== fingerprint) return json(409, { error: 'IDEMPOTENCY_CONFLICT' });
				return json(200, worker.tokenRunStartSchema.parse({ ...prior.response, started: false }));
			}
			// Guard after the asynchronous body read: two simultaneous submissions cannot race.
			if (running || reviewing) return json(409, { error: 'ALREADY_RUNNING' });
			const runId = randomUUID();
			const started = { started: true, runId, recordId: request.recordId ?? null };
			if (key) {
				submissions.set(key, { fingerprint, response: started });
				while (submissions.size > 100) submissions.delete(submissions.keys().next().value);
			}
			void run(request, runId);
			return json(202, worker.tokenRunStartSchema.parse(started));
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
