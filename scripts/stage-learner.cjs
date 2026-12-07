// Creates a secret-free deployment directory; never copies local admin history.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { readLearnerSnapshot } = require('./learner-snapshot.cjs');
const root = path.resolve(__dirname, '..');
async function main() {
	const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'bocaditos-learner-'));
	const copy = (p) =>
		fs.cpSync(path.join(root, p), path.join(dest, p), {
			recursive: true,
			filter: (p) => !p.includes('/lib/generated/'),
		});
	for (const p of [
		'api',
		'lib',
		'frontend',
		'styles',
		'docs/design/ui/assets',
		'prisma',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
		'tsconfig.frontend.json',
		'vite.config.mts',
		'vercel.json',
		'prisma.config.ts',
		'prisma.learner.config.mts',
	])
		copy(p);
	fs.mkdirSync(path.join(dest, 'scripts'));
	copy('scripts/initialize-learner.cjs');
	fs.mkdirSync(path.join(dest, '.vercel'));
	copy('.vercel/project.json');
	const { order, data } = await readLearnerSnapshot();
	fs.mkdirSync(path.join(dest, 'deployment'));
	fs.writeFileSync(
		path.join(dest, 'deployment/learner-seed.json'),
		JSON.stringify(order.map((table) => ({ table, rows: data[table] }))),
		{ mode: 0o600 },
	);
	console.log(
		JSON.stringify({
			directory: dest,
			counts: Object.fromEntries(order.map((t) => [t, data[t].length])),
		}),
	);
}
main().catch(() => {
	console.error('Learner staging failed; no deployment was performed.');
	process.exitCode = 1;
});
