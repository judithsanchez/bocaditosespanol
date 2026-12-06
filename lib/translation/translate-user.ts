import { randomUUID } from 'node:crypto';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { TrackedClaudeClient } from '../ai/TrackedClaudeClient';
import { TRANSLATION_PROMPT, TRANSLATION_PROMPT_VERSION } from '../ai/translation/prompt';
import { translationInputSchema } from '../contracts/translation/input';
import { translationOutputSchema } from '../contracts/translation/output';
import { validateTranslationOutput } from './validate-output';
/** Learner execution retains content only in request/response memory; no database dependency. */
export async function translateUser(inputValue: unknown) {
	const input = translationInputSchema.parse(inputValue);
	const client = new TrackedClaudeClient();
	const response = await client.request(
		{
			model: 'claude-sonnet-5-5',
			max_tokens: 24000,
			system: TRANSLATION_PROMPT,
			messages: [{ role: 'user', content: JSON.stringify(input) }],
			output_config: { format: zodOutputFormat(translationOutputSchema), effort: 'medium' },
		},
		{
			runId: randomUUID(),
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
		{ timeoutMs: 180000 },
	);
	return response.value;
}
