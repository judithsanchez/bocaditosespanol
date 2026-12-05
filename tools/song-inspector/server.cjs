#!/usr/bin/env node
// Disposable loopback-only inspector. Only compiled code/static assets touch disk.
const { createServer } = require('node:http');
const net = require('node:net');
// Give distant hosts a usable TCP connection window; retain each request's overall timeout.
net.setDefaultAutoSelectFamilyAttemptTimeout(
	Math.max(2000, net.getDefaultAutoSelectFamilyAttemptTimeout()),
);
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = resolve(__dirname, '../..');
const build = resolve(root, 'logs/song-inspector/.build');
try {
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
		{ cwd: root, stdio: 'pipe' },
	);
} catch {
	console.error('Inspector compilation failed. Run npm run typecheck for diagnostics.');
	process.exit(1);
}
const {
	inspectSong,
	createMorphologyService,
	KaikkiDictionaryService,
	ElelexService,
	EnglishVocabularyService,
} = require(resolve(build, 'tools/song-inspector/prepare.js'));
const morphology = createMorphologyService(resolve(root, 'logs/morphology/unimorph-spa.tsv'));
const dictionaryProvider = new KaikkiDictionaryService();
const vocabularyProvider = new EnglishVocabularyService(
	new ElelexService(resolve(root, 'logs/vocabulary/ELELex.tsv')),
	resolve(root, 'logs/vocabulary/EFLLex.tsv'),
);
const port = Number(process.env.SONG_INSPECTOR_PORT || 4318);
if (!Number.isSafeInteger(port) || port < 1024 || port > 65535)
	throw new Error('Invalid inspector port');
const authority = `127.0.0.1:${port}`,
	origin = `http://${authority}`;
let recordPromise;
async function getRecord() {
	if (!recordPromise)
		recordPromise = (async () => {
			const response = await fetch('https://lrclib.net/api/get/25101990', {
				cache: 'no-store',
				signal: AbortSignal.timeout(15000),
			});
			if (!response.ok) throw new Error('SOURCE_UNAVAILABLE');
			const raw = await response.text();
			if (Buffer.byteLength(raw) > 2_000_000) throw new Error('SOURCE_TOO_LARGE');
			const record = JSON.parse(raw);
			if (record.id !== 25101990) throw new Error('SOURCE_MISMATCH');
			return record;
		})().catch(() => {
			recordPromise = undefined;
			throw new Error('SOURCE_UNAVAILABLE');
		});
	return recordPromise;
}
const assets = {
	'/': ['index.html', 'text/html'],
	'/app.js': ['app.js', 'text/javascript'],
	'/word-card.js': ['word-card.js', 'text/javascript'],
	'/paradigm-view.js': ['paradigm-view.js', 'text/javascript'],
	'/sentence-view.js': ['sentence-view.js', 'text/javascript'],
	'/word-view.js': ['word-view.js', 'text/javascript'],
	'/grammar-view.js': ['grammar-view.js', 'text/javascript'],
	'/style.css': ['style.css', 'text/css'],
};
const server = createServer(async (req, res) => {
	res.setHeader('Cache-Control', 'no-store, max-age=0');
	res.setHeader('X-Content-Type-Options', 'nosniff');
	res.setHeader('Referrer-Policy', 'no-referrer');
	res.setHeader(
		'Content-Security-Policy',
		"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'none'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
	);
	const send = (code, value) => {
		res.writeHead(code, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify(value));
	};
	if (req.headers.host !== authority) return send(403, { error: 'LOCAL_ACCESS_ONLY' });
	if (req.method === 'GET' && Object.hasOwn(assets, req.url)) {
		const [file, type] = assets[req.url];
		res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
		return res.end(readFileSync(resolve(__dirname, file)));
	}
	if (
		req.method !== 'POST' ||
		req.headers.origin !== origin ||
		req.headers['x-song-inspector'] !== '1'
	)
		return send(403, { error: 'LOCAL_ACCESS_ONLY' });
	if (!['/api/process', '/api/clear', '/api/dictionary/status'].includes(req.url))
		return send(404, { error: 'NOT_FOUND' });
	try {
		if (req.url === '/api/dictionary/status') return send(200, dictionaryProvider.status());
		if (req.url === '/api/clear') {
			recordPromise = undefined;
			morphology.clear();
			dictionaryProvider.clear();
			vocabularyProvider.clear();
			return send(200, { cleared: true });
		}
		let body = '';
		for await (const chunk of req) {
			body += chunk.toString();
			if (Buffer.byteLength(body) > 100_000) return send(413, { error: 'INPUT_TOO_LARGE' });
		}
		const result = await inspectSong(
			await getRecord(),
			JSON.parse(body || '{}'),
			morphology,
			dictionaryProvider,
			vocabularyProvider,
		);
		send(200, result);
	} catch (error) {
		// No upstream text, input, stack, source, or validation payload in errors/logs.
		send(error.message === 'SOURCE_UNAVAILABLE' ? 502 : 400, {
			error:
				error.message === 'SOURCE_UNAVAILABLE' ? 'SOURCE_UNAVAILABLE' : 'INVALID_PREPARATION_INPUT',
		});
	}
});
server.on('error', () => {
	console.error('Inspector cannot bind its local port.');
	process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () =>
	console.log(`Song inspector: ${origin} — memory only; Ctrl+C to stop.`),
);
for (const signal of ['SIGINT', 'SIGTERM'])
	process.on(signal, () => {
		recordPromise = undefined;
		server.close();
		server.closeAllConnections();
	});
