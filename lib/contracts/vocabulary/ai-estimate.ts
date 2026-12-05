import { z } from 'zod';
import { vocabularyTargetSchema } from './target';
import { aiCommonnessEstimateSchema } from './ai-commonness';
import { aiVocabularyLevelEstimateSchema } from './ai-level';

// Future output contract only; no prompt/provider call or automatic acceptance.
export const aiVocabularyEstimateSchema = vocabularyTargetSchema
	.extend({
		method: z.literal('AI_ESTIMATE'),
		commonness: aiCommonnessEstimateSchema,
		vocabularyLevel: aiVocabularyLevelEstimateSchema,
		rationale: z.string().trim().min(1).max(1000),
		regions: z.array(z.string().trim().min(1).max(100)),
		registers: z.array(z.string().trim().min(1).max(100)),
		requiresReview: z.boolean(),
		model: z.string().min(1),
		promptVersion: z.string().min(1),
		assessedAt: z.string().datetime(),
	})
	.strict();
export type AiVocabularyEstimate = z.infer<typeof aiVocabularyEstimateSchema>;
