const { resolve } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = resolve(__dirname, '../..');
const admin = process.argv.includes('--admin');
if (process.argv.slice(2).some((arg) => arg !== '--admin'))
	throw Error('Only --admin is supported.');
const build = resolve(root, 'logs/read-api', admin ? 'admin-build' : 'learner-build');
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
		resolve(root, 'lib/api/server.ts'),
	],
	{ stdio: 'inherit' },
);
require(resolve(build, 'lib/api/server.js'))
	.startReadApi(root, admin)
	.catch(() => {
		console.error('Read API could not start. Check the local database and listen port.');
		process.exitCode = 1;
	});
