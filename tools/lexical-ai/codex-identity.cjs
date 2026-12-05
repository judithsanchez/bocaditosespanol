const { spawn } = require('node:child_process');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
exports.runCodex = (input, prompt, schema, validate, model = 'gpt-6.1-sol') =>
	new Promise((resolve) => {
		const dir = mkdtempSync(join(tmpdir(), 'bocaditos-identity-'));
		const schemaPath = join(dir, 'schema.json');
		writeFileSync(schemaPath, JSON.stringify(schema));
		const env = { ...process.env };
		delete env.ANTHROPIC_API_KEY;
		delete env.CLAUDE_CODE;
		const start = performance.now();
		const child = spawn(
			'codex',
			[
				'exec',
				'--ignore-user-config',
				'--ephemeral',
				'--skip-git-repo-check',
				'-C',
				dir,
				'-s',
				'read-only',
				'-m',
				model,
				'-c',
				'model_reasoning_effort="low"',
				'-c',
				'features.shell_tool=false',
				'-c',
				'features.multi_agent=false',
				'--output-schema',
				schemaPath,
				'--json',
				'-',
			],
			{ stdio: ['pipe', 'pipe', 'pipe'], env },
		);
		let buffer = '',
			lastMessage = null,
			usage = null,
			total = 0,
			settled = false;
		const finish = (result) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			rmSync(schemaPath, { force: true }); // Our non-content schema; never remove provider-owned files.
			resolve({
				...result,
				durationMs: Math.round(performance.now() - start),
				usage,
				estimatedUsd: null,
				billing: 'ChatGPT subscription; dollar charge unavailable',
				effort: 'low',
				harness: 'Codex CLI',
			});
		};
		const timer = setTimeout(() => {
			child.kill('SIGTERM');
			finish({ state: 'failed', error: 'CODEX_TIMEOUT' });
		}, 300000);
		const consume = (line) => {
			try {
				const e = JSON.parse(line);
				if (e.type === 'item.completed' && e.item?.type === 'agent_message')
					lastMessage = e.item.text;
				if (e.type === 'turn.completed' && e.usage)
					usage = {
						input: e.usage.input_tokens,
						output: e.usage.output_tokens,
						cached: e.usage.cached_input_tokens ?? null,
					};
			} catch {}
		};
		child.stdout.on('data', (chunk) => {
			total += chunk.length;
			if (total > 5_000_000) {
				child.kill('SIGTERM');
				return finish({ state: 'failed', error: 'CODEX_OUTPUT_LIMIT' });
			}
			buffer += chunk;
			let n;
			while ((n = buffer.indexOf('\n')) >= 0) {
				consume(buffer.slice(0, n));
				buffer = buffer.slice(n + 1);
			}
		});
		child.stderr.on('data', () => {});
		child.stdin.on('error', () => {});
		child.on('error', () => finish({ state: 'failed', error: 'CODEX_START_FAILED' }));
		child.on('close', (code) => {
			if (buffer.trim()) consume(buffer);
			if (code !== 0) return finish({ state: 'failed', error: 'CODEX_NONZERO_EXIT' });
			let output;
			try {
				output = JSON.parse(lastMessage);
				finish({ state: 'complete', output: validate(input, output) });
			} catch {
				finish({ state: 'failed', error: 'CODEX_INVALID_OUTPUT', output });
			}
		});
		child.stdin.end(prompt + '\n\n' + JSON.stringify(input));
	});
