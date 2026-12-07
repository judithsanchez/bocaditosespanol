#!/usr/bin/env node
// Offline audit of the already installed public Spanish dataset. Compiled code only goes to logs.
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const root = resolve(__dirname, '..');
const build = resolve(root, 'logs/morphology/.audit-build');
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
			'--skipLibCheck',
			'--rootDir',
			root,
			'--outDir',
			build,
			resolve(root, 'lib/linguistics/audit-tags.ts'),
		],
		{ cwd: root, stdio: 'pipe' },
	);
	const { auditUnimorphTags } = require(resolve(build, 'lib/linguistics/audit-tags.js'));
	auditUnimorphTags(resolve(root, 'logs/morphology/unimorph-spa.tsv'))
		.then((report) => {
			console.log(JSON.stringify(report, null, 2));
			if (report.unknownTags.length) process.exitCode = 1;
		})
		.catch(() => {
			console.error('Morphology audit failed: verify the installed dataset and checksum.');
			process.exitCode = 1;
		});
} catch {
	console.error('Morphology audit compilation failed; run npm run typecheck.');
	process.exitCode = 1;
}
