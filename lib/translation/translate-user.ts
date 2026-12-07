import { randomUUID } from 'node:crypto';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { TrackedClaudeClient } from '../ai/TrackedClaudeClient';
import { type UsageLedger, type UsageEvent } from '../ai/usage';
import { translationPrompt, TRANSLATION_PROMPT_VERSION } from '../ai/translation/prompt';
import { translationInputSchema } from '../contracts/translation/input';
import { translationOutputSchema } from '../contracts/translation/output';
import { translationRunMetadataSchema } from '../contracts/translation/run-metadata';
import { LEARNER_TRANSLATION_MODEL } from './policy';
import { validateTranslationOutput } from './validate-output';
/** No database or content persistence. Host supplies content-free accounting if needed. */
export async function executeUserTranslation(
	inputValue: unknown,
	options: {
		ledger?: Pick<UsageLedger, 'append' | 'stamp'>;
		signal?: AbortSignal;
	} = {},
) {
	const input = translationInputSchema.parse(inputValue);
	if (
		!input.sentences.length ||
		input.sentences.length > 300 ||
		Buffer.byteLength(JSON.stringify(input)) > 60000
	)
		throw Error('TRANSLATION_TOO_LARGE');
	const runId = randomUUID(),
		createdAt = new Date().toISOString(),
		started = performance.now();
	let finished: Extract<UsageEvent, { type: 'finished' }> | undefined;
	const ledger = options.ledger
		? {
				stamp: () => options.ledger!.stamp(),
				append: async (value: unknown) => {
					const event = value as UsageEvent;
					if (event.type === 'finished') finished = event;
					await options.ledger!.append(value);
				},
			}
		: undefined;
	const client = new TrackedClaudeClient(ledger);
	const response = await client.request(
		{
			model: LEARNER_TRANSLATION_MODEL,
			max_tokens: 24000,
			system: translationPrompt(),
			messages: [{ role: 'user', content: JSON.stringify(input) }],
			output_config: { format: zodOutputFormat(translationOutputSchema), effort: 'medium' },
		},
		{
			runId,
			operation: 'lesson',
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
			return validateTranslationOutput(input, JSON.parse(text));
		},
		{ timeoutMs: 180000, signal: options.signal },
	);
	return {
		output: response.value,
		metadata: translationRunMetadataSchema.parse({
			runId,
			provider: 'Anthropic',
			tool: 'Messages API',
			model: LEARNER_TRANSLATION_MODEL,
			effort: 'medium',
			promptVersion: TRANSLATION_PROMPT_VERSION,
			schemaVersion: 'translation-v2',
			createdAt,
			durationMs: Math.round(performance.now() - started),
			usage: finished?.usage
				? { inputTokens: finished.usage.input, outputTokens: finished.usage.output }
				: null,
			estimatedUsd: finished?.estimatedUsd ?? null,
		}),
	};
}
export async function translateUser(inputValue: unknown) {
	return (await executeUserTranslation(inputValue)).output;
}
