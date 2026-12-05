const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const { zodOutputFormat } = require('@anthropic-ai/sdk/helpers/zod');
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
const { runCodex } = require('../lexical-ai/codex-identity.cjs');
(async () => {
	const prepared = await worker.prepare(root, Number(process.argv[2]));
	console.log(
		JSON.stringify({
			stage: 'translating',
			model: 'gpt-6.2-astra',
			effort: 'low',
			sentences: prepared.input.sentences.length,
			structuredOutput: 'native JSON Schema',
			schema: 'translation-v2',
		}),
	);
	const response = await runCodex(
		prepared.input,
		worker.TRANSLATION_PROMPT,
		zodOutputFormat(worker.translationOutputSchema).schema,
		worker.validateTranslationOutput,
		'gpt-6.2-astra',
	);
	const saved = await worker.save(root, prepared, response);
	console.log(JSON.stringify({ stage: 'saved', ...saved }));
	if (saved.status === 'FAILED') process.exitCode = 1;
})().catch((e) => {
	console.error(JSON.stringify({ stage: 'failed', error: e.name, code: e.code ?? null }));
	process.exitCode = 1;
});
