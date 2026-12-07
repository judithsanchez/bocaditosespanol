import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { randomUUID } from 'node:crypto';
import { TrackedClaudeClient } from '../../lib/ai/TrackedClaudeClient';
import { UsageLedger } from '../../lib/ai/usage';
import { translationInputSchema } from '../../lib/contracts/translation/input';
import { translationOutputSchema } from '../../lib/contracts/translation/output';
import { translationPrompt, TRANSLATION_PROMPT_VERSION } from '../../lib/ai/translation/prompt';
import { prepareSource } from '../../lib/pipelines/song/source';
import { lrclibSourceInput } from '../../lib/pipelines/song/lrclib';

export const models = ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'];
export const comparison: {
	state: string;
	prompt: string;
	settings: unknown;
	sentences: unknown[];
	results: unknown[];
} = {
	state: 'starting',
	prompt: translationPrompt(),
	settings: {
		promptVersion: TRANSLATION_PROMPT_VERSION,
		maxOutputTokens: 24000,
		effort: 'medium',
		structuredOutput: 'output_config.format / json_schema',
		retries: 0,
		concurrency: 3,
		pricingDate: '2026-12-05',
	},
	sentences: [],
	results: models.map((model) => ({ model, state: 'waiting' })),
};
export async function run() {
	const apiKey = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_CODE;
	if (!apiKey) {
		comparison.state = 'API key missing';
		return;
	}
	const sdk = new Anthropic({ apiKey, maxRetries: 0, logLevel: 'off', timeout: 20000 });
	const available = new Set<string>();
	for await (const m of sdk.models.list({ limit: 100 })) available.add(m.id);
	if (models.some((m) => !available.has(m))) {
		comparison.state = 'Requested model unavailable; no translation calls made';
		return;
	}
	const response = await fetch('https://lrclib.net/api/get/25101990', {
		signal: AbortSignal.timeout(20000),
	});
	if (!response.ok) throw Error('LYRIC_SOURCE_UNAVAILABLE');
	const prepared = prepareSource(lrclibSourceInput(await response.json()).source);
	const input = translationInputSchema.parse({
		sentences: prepared.sentences.map((s, i) => ({ sentenceId: `s${i + 1}`, text: s.content })),
		context: { previousSentence: null, nextSentence: null },
		targetLanguage: 'en',
	});
	comparison.sentences = input.sentences;
	comparison.state = 'running';
	const ledger = new UsageLedger();
	const client = new TrackedClaudeClient(ledger, apiKey);
	const runId = randomUUID();
	// Identical payload and API-native schema for each model; no tool/agent loop.
	const content = JSON.stringify(input);
	const format = zodOutputFormat(translationOutputSchema);
	await Promise.allSettled(
		models.map(async (model, index) => {
			comparison.results[index] = { model, state: 'running' };
			const start = performance.now();
			try {
				const result = await client.request(
					{
						model,
						max_tokens: 24000,
						system: translationPrompt(),
						messages: [{ role: 'user', content }],
						output_config: { format, effort: 'medium' },
					},
					{
						runId,
						operation: 'diagnostic',
						attempt: 1,
						items: input.sentences.length,
						promptVersion: TRANSLATION_PROMPT_VERSION,
					},
					(message) => {
						if (message.stop_reason !== 'end_turn') throw Error('INCOMPLETE_OR_REFUSED');
						const text = message.content
							.filter((b) => b.type === 'text')
							.map((b) => b.text)
							.join('');
						const parsed = translationOutputSchema.parse(JSON.parse(text));
						if (
							parsed.sentences.length !== input.sentences.length ||
							parsed.sentences.some(
								(s, i) =>
									s.sentenceId !== input.sentences[i].sentenceId ||
									((!s.contextualTranslation || !s.literalTranslation) && !s.reviewFlags.length),
							)
						)
							throw Error('INVALID_SENTENCE_COVERAGE');
						return parsed;
					},
					{ timeoutMs: 180000 },
				);
				const { events } = await ledger.read();
				const event = events.find((e) => e.type === 'finished' && e.attemptId === result.attemptId);
				comparison.results[index] = {
					model,
					state: 'complete',
					elapsedMs: Math.round(performance.now() - start),
					metrics:
						event?.type === 'finished'
							? {
									durationMs: event.durationMs,
									usage: event.usage,
									estimatedUsd: event.estimatedUsd,
								}
							: null,
					output: result.value,
				};
			} catch (error) {
				comparison.results[index] = {
					model,
					state: 'failed',
					elapsedMs: Math.round(performance.now() - start),
					error: error instanceof Error ? error.message : 'REQUEST_FAILED',
				};
			}
		}),
	);
	comparison.state = 'finished';
	console.log(
		JSON.stringify({
			state: comparison.state,
			sentences: input.sentences.length,
			results: comparison.results.map((r: any) => ({
				model: r.model,
				state: r.state,
				metrics: r.metrics,
				error: r.error,
			})),
		}),
	);
}
