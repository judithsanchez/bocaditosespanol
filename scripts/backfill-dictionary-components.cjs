// Explicit local-only, idempotent migration of normalized lexical data; never runs AI.
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const root = resolve(__dirname, '..'),
	build = resolve(root, 'logs/component-backfill/.build');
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
		resolve(root, 'tools/token-run/worker.ts'),
	],
	{ stdio: 'inherit' },
);
const worker = require(resolve(build, 'tools/token-run/worker.js'));
worker.requireLocalAdminRuntime(root);
const db = worker.createDictionaryClient(root);
(async () => {
	try {
		console.log(JSON.stringify(await new worker.DictionaryDecompositionRepository(db).backfill()));
	} finally {
		await db.$disconnect();
	}
})().catch(() => {
	console.error('Component backfill failed; safe to retry after resolving database/schema errors.');
	process.exitCode = 1;
});
