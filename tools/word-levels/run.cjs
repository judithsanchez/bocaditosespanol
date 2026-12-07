// Assigns ELELex word levels to local dictionary entries. No AI, network or learner writes.
const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/word-levels/.build');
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
require(resolve(build, 'tools/word-levels/worker.js'))
	.run(root)
	.then((summary) => {
		if (!summary) {
			console.error('ELELex is unavailable; run npm run setup:vocabulary. Nothing was written.');
			process.exitCode = 1;
		} else console.log(JSON.stringify(summary));
	});
