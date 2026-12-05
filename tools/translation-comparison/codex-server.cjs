// One explicitly launched Codex comparison. Source and responses stay in memory.
const { createServer } = require('node:http');
const { readFileSync, writeFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { spawn } = require('node:child_process');
const { zodOutputFormat } = require('@anthropic-ai/sdk/helpers/zod');
const {
	translationOutputSchema,
} = require('../../logs/translation-comparison/.build/lib/contracts/translation/output.js');
(async () => {
	const prior = await fetch('http://127.0.0.1:4320/results').then((r) => r.json());
	if (prior.state !== 'finished') throw Error('Original comparison must be finished');
	const result = { model: 'GPT 6.1 Sol · Codex · low', state: 'running' };
	const data = {
		...prior,
		state: 'running',
		results: [prior.results.find((r) => r.model === 'claude-sonnet-5-5'), result],
		settings: {
			...prior.settings,
			codex: {
				model: 'gpt-6.1-sol',
				effort: 'low',
				billing: 'ChatGPT subscription; dollar charge not available',
				schema: 'codex exec --output-schema',
				harness: 'Codex CLI; not an identical API envelope',
			},
		},
	};
	const dir = mkdtempSync(join(tmpdir(), 'bocaditos-codex-'));
	const schema = join(dir, 'schema.json');
	writeFileSync(schema, JSON.stringify(zodOutputFormat(translationOutputSchema).schema));
	const server = createServer((req, res) => {
		res.setHeader('Cache-Control', 'no-store');
		res.setHeader(
			'Content-Security-Policy',
			"default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'",
		);
		if (req.headers.host !== '127.0.0.1:4321' || req.method !== 'GET') {
			res.writeHead(403);
			return res.end();
		}
		if (req.url === '/results') {
			res.setHeader('Content-Type', 'application/json');
			return res.end(JSON.stringify(data));
		}
		const files = {
			'/': ['index.html', 'text/html'],
			'/app.js': ['app.js', 'text/javascript'],
			'/style.css': ['style.css', 'text/css'],
		};
		const entry = files[req.url];
		if (!entry) {
			res.writeHead(404);
			return res.end();
		}
		let content = readFileSync(join(__dirname, entry[0]), 'utf8');
		if (req.url === '/')
			content = content
				.replace('One song. Three translators.', 'Sonnet API vs Codex.')
				.replace(
					'identical prompt, sentences and API-enforced JSON schema.',
					'same translation instructions, sentences and JSON schema; different model, effort and harness.',
				)
				.replace(
					'Costs are estimates from returned token usage.',
					'Sonnet cost is an API estimate. Codex uses ChatGPT subscription usage; no dollar charge is reported.',
				);
		if (req.url === '/style.css')
			content = content.replace('repeat(3,minmax(0,1fr))', 'repeat(2,minmax(0,1fr))');
		res.setHeader('Content-Type', entry[1]);
		res.end(content);
	});
	server.listen(4321, '127.0.0.1', () => console.log('Comparison: http://127.0.0.1:4321/'));
	const started = performance.now();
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
			'gpt-6.1-sol',
			'-c',
			'model_reasoning_effort="low"',
			'-c',
			'features.shell_tool=false',
			'-c',
			'features.multi_agent=false',
			'--output-schema',
			schema,
			'--json',
			'-',
		],
		{ stdio: ['pipe', 'pipe', 'pipe'] },
	);
	let buffer = '',
		messages = [],
		usage = null,
		errors = [];
	child.stdout.on('data', (chunk) => {
		buffer += chunk;
		let i;
		while ((i = buffer.indexOf('\n')) >= 0) {
			const line = buffer.slice(0, i);
			buffer = buffer.slice(i + 1);
			try {
				const e = JSON.parse(line);
				if (e.type === 'item.completed' && e.item?.type === 'agent_message')
					messages.push(e.item.text);
				if (e.type === 'turn.completed') usage = e.usage;
				if (e.type === 'error') errors.push(e.message);
			} catch {}
		}
	});
	child.stderr.on('data', () => {});
	child.on('error', () => {
		result.state = 'failed';
		result.error = 'Codex could not start';
		data.state = 'finished';
	});
	child.on('close', (code) => {
		const durationMs = Math.round(performance.now() - started);
		result.metrics = {
			durationMs,
			estimatedUsd: null,
			usage: usage ? { input: usage.input_tokens, output: usage.output_tokens } : null,
		};
		try {
			if (code !== 0) throw Error(errors.join('; ') || `CLI exit ${code}`);
			const output = translationOutputSchema.parse(JSON.parse(messages.at(-1)));
			if (
				output.sentences.length !== prior.sentences.length ||
				output.sentences.some((s, i) => s.sentenceId !== prior.sentences[i].sentenceId)
			)
				throw Error('Sentence identifiers/order mismatch');
			result.output = output;
			result.state = 'complete';
		} catch (e) {
			result.state = 'failed';
			result.error = e.message;
		}
		data.state = 'finished';
		console.log(
			JSON.stringify({
				state: result.state,
				durationMs,
				usage,
				error: result.error,
				translated: result.output?.sentences.filter(
					(s) => s.contextualTranslation !== null && s.literalTranslation !== null,
				).length,
			}),
		);
	});
	child.stdin.end(
		prior.prompt +
			'\n\n' +
			JSON.stringify({
				sentences: prior.sentences,
				context: { previousSentence: null, nextSentence: null },
				targetLanguage: 'en',
			}),
	);
})();
