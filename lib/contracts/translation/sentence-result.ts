import { z } from 'zod/v4';
import { translationReviewFlagSchema } from './review-flag';
export const sentenceTranslationSchema = z
	.object({
		sentenceId: z.string(),
		contextualTranslation: z.string().nullable(),
		literalTranslation: z.string().nullable(),
		contextExplanation: z.string().min(1).max(600).nullable(),
		reviewFlags: z.array(translationReviewFlagSchema),
	})
	.strict();
export type SentenceTranslation = z.infer<typeof sentenceTranslationSchema>;
