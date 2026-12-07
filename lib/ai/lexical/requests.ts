import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { MessageCreateParamsNonStreaming } from '@anthropic-ai/sdk/resources/messages';
import { validateIdentityInput } from './validation';
import { identityRecoveryOutputSchema } from '../../contracts/lexical-ai/identity-output';
import { lexicalReviewInputSchema } from '../../contracts/lexical-ai/review-input';
import { lexicalReviewOutputSchema } from '../../contracts/lexical-ai/review-output';
import { identityRecoveryPrompt } from './identity-prompt';
import { lexicalReviewPrompt } from './review-prompt';
/** Native API JSON-schema enforcement; metadata and acceptance are host responsibilities. */
export function identityRequest(input: unknown, model: string): MessageCreateParamsNonStreaming {
	return {
		model,
		max_tokens: 16000,
		system: identityRecoveryPrompt(),
		messages: [{ role: 'user', content: JSON.stringify(validateIdentityInput(input)) }],
		output_config: { format: zodOutputFormat(identityRecoveryOutputSchema), effort: 'medium' },
	};
}
export function lexicalReviewRequest(
	input: unknown,
	model: string,
): MessageCreateParamsNonStreaming {
	return {
		model,
		max_tokens: 14000,
		system: lexicalReviewPrompt(),
		messages: [{ role: 'user', content: JSON.stringify(lexicalReviewInputSchema.parse(input)) }],
		output_config: { format: zodOutputFormat(lexicalReviewOutputSchema), effort: 'medium' },
	};
}
