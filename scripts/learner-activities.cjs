// Builds the published learner copy of each song from local admin data (lib/learner/publish.ts),
// compiled to ignored logs/ the same way the read API is. Read-only local database access.
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
async function buildLearnerActivities(songIds) {
	const build = path.join(root, 'logs/learner-publish');
	execFileSync(
		process.execPath,
		[
			path.join(root, 'node_modules/typescript/bin/tsc'),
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
			path.join(root, 'lib/learner/publish.ts'),
			path.join(root, 'lib/database/client.ts'),
		],
		{ stdio: 'inherit' },
	);
	const { publishedActivity } = require(path.join(build, 'lib/learner/publish.js'));
	const { createDictionaryClient } = require(path.join(build, 'lib/database/client.js'));
	const db = createDictionaryClient(root, { readOnly: true });
	try {
		const rows = [];
		for (const songId of songIds) {
			const activity = await publishedActivity(db, songId);
			if (activity) rows.push({ songId, activity });
		}
		return rows;
	} finally {
		await db.$disconnect();
	}
}
module.exports = { buildLearnerActivities };
