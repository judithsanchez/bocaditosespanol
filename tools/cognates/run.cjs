// Checks cognate flags on local dictionary entries (--all, --preview). No AI, network or learner writes.
const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/cognates/.build');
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
require(resolve(build, 'tools/cognates/worker.js'))
	.run(root, process.argv.slice(2))
	.then((summary) => {
		if (!summary) {
			console.error(
				'EFLLex or CogNet is unavailable; run npm run setup:vocabulary. Nothing was written.',
			);
			process.exitCode = 1;
		} else console.log(JSON.stringify(summary, null, 1));
	});
