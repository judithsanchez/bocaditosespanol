import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

it('compiles and runs stats from a fresh workspace without stale builds or the user ledger', async () => {
	const project = resolve(__dirname, '../../..');
	const workspace = await mkdtemp(join(tmpdir(), 'bocaditos-usage-cli-test-'));
	try {
		await mkdir(join(workspace, 'scripts'));
		await cp(join(project, 'scripts/ai-usage.cjs'), join(workspace, 'scripts/ai-usage.cjs'));
		await cp(join(project, 'lib'), join(workspace, 'lib'), {
			recursive: true,
			filter: (source) => !source.split(sep).includes('__tests__'),
		});
		await symlink(join(project, 'node_modules'), join(workspace, 'node_modules'), 'dir');
		const { stdout } = await run(
			process.execPath,
			[join(workspace, 'scripts/ai-usage.cjs'), 'stats', '--json'],
			{ cwd: workspace, env: { PATH: process.env.PATH } },
		);
		const report = JSON.parse(stdout);
		expect(report.balance).toBeNull();
		expect(report.total).toMatchObject({ attempts: 0, unknownCharges: 0, estimatedUsd: 0 });
		expect(await readFile(join(workspace, 'logs/claude/.build/lib/ai/usage.js'), 'utf8')).toContain(
			'tokenUsage',
		);
	} finally {
		await rm(workspace, { recursive: true, force: true });
	}
}, 20_000);
