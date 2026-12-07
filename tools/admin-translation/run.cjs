const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/admin-translation/.build');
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
const worker = require(resolve(build, 'tools/admin-translation/worker.js'));
(async () => {
	const prepared = await worker.prepare(root, Number(process.argv[2]));
	console.log(
		JSON.stringify({
			stage: 'translating',
			model: 'claude-sonnet-5-5',
			effort: 'medium',
			sentences: prepared.input.sentences.length,
			structuredOutput: 'native JSON Schema',
			schema: 'translation-v2',
		}),
	);
	const saved = await worker.translateAndSave(root, prepared);
	console.log(JSON.stringify({ stage: 'saved', ...saved }));
	if (saved.status === 'FAILED') process.exitCode = 1;
})().catch((e) => {
	console.error(JSON.stringify({ stage: 'failed', error: e.name, code: e.code ?? null }));
	process.exitCode = 1;
});
