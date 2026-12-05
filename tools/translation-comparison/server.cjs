// Loopback-only, in-memory comparison artifact. Starting the process initiates three authorized calls once.
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const net = require('node:net');
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/translation-comparison/.build');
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
		resolve(__dirname, 'run.ts'),
	],
	{ stdio: 'pipe' },
);
const { comparison, run } = require(resolve(build, 'tools/translation-comparison/run.js'));
const host = '127.0.0.1:4320';
const server = createServer((req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	res.setHeader('X-Content-Type-Options', 'nosniff');
	res.setHeader(
		'Content-Security-Policy',
		"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'",
	);
	if (req.headers.host !== host || req.method !== 'GET') {
		res.writeHead(403);
		return res.end();
	}
	const assets = {
		'/': ['index.html', 'text/html'],
		'/app.js': ['app.js', 'text/javascript'],
		'/style.css': ['style.css', 'text/css'],
	};
	if (req.url === '/results') {
		res.setHeader('Content-Type', 'application/json');
		return res.end(JSON.stringify(comparison));
	}
	if (!assets[req.url]) {
		res.writeHead(404);
		return res.end();
	}
	const [file, type] = assets[req.url];
	res.setHeader('Content-Type', type + '; charset=utf-8');
	res.end(readFileSync(resolve(__dirname, file)));
});
server.listen(4320, '127.0.0.1', () => {
	console.log('Translation comparison: http://127.0.0.1:4320/');
	run().catch(() => {
		comparison.state = 'Setup failed; inspect configuration. No automatic retries.';
	});
});
