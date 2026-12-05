// The official Anthropic structured-output helper requires Zod 4, available in our installed Zod package.
import { z } from 'zod/v4';
export const translationReviewFlagSchema = z
	.object({
		code: z.enum([
			'AMBIGUOUS_MEANING',
			'INCOMPLETE_TEXT',
			'UNCLEAR_REFERENCE',
			'POSSIBLE_SOURCE_ERROR',
		]),
		explanation: z.string(),
	})
	.strict();
export type TranslationReviewFlag = z.infer<typeof translationReviewFlagSchema>;
