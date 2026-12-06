const { mkdirSync, openSync, writeSync, closeSync } = require('node:fs');
const { join } = require('node:path');
/** One private append-only JSONL file per run. No source text, prompts or raw errors. */
exports.createRunLog = (root, runId, recordId) => {
	if (!/^[0-9a-f-]{36}$/i.test(runId)) throw Error('INVALID_RUN_ID');
	const directory = join(root, '.local', 'processing-logs');
	mkdirSync(directory, { recursive: true, mode: 0o700 });
	const path = join(directory, runId + '.jsonl');
	const fd = openSync(path, 'wx', 0o600);
	const started = Date.now();
	let previous = started,
		stage = 'loading',
		closed = false;
	const write = (event, data) =>
		writeSync(
			fd,
			JSON.stringify({
				version: 1,
				runId,
				at: new Date().toISOString(),
				elapsedMs: Date.now() - started,
				event,
				...data,
			}) + '\n',
		);
	write('started', { recordId: recordId ?? null, source: recordId ? 'LRCLIB' : 'PASTED', stage });
	return {
		progress(next) {
			if (next === stage) return;
			const now = Date.now();
			write('stage', { stage, durationMs: now - previous, nextStage: next });
			stage = next;
			previous = now;
		},
		finish(state) {
			if (closed) return;
			try {
				const result = state.result?.result;
				write('finished', {
					status: state.stage === 'failed' ? 'FAILED' : (result?.state ?? 'UNKNOWN'),
					lastStage: stage,
					lastStageDurationMs: Date.now() - previous,
					counts: result?.counts ?? null,
					excludedOccurrences: result?.excludedOccurrences ?? null,
					database: state.result?.database ?? null,
					errors: state.stage === 'failed' ? [state.detail] : (state.result?.errors ?? []),
					ai: state.metrics.map((m) => ({
						kind: m.kind,
						reused: m.reused,
						items: m.items ?? null,
						durationMs: m.durationMs ?? null,
						state: m.state ?? null,
					})),
					words:
						result?.words.map((w) => ({
							form: w.form,
							state: w.state,
							origin: w.origin,
							standardForms: w.standardForms,
						})) ?? [],
				});
			} finally {
				closed = true;
				closeSync(fd);
			}
		},
	};
};
