import { text } from '../shared/text';
import { sentenceResultLearningInsightDifficultySchema } from './insight-difficulty';
import { z } from 'zod';
export const sentenceResultLearningInsightSchema = z
	.object({
		text,
		difficulty: sentenceResultLearningInsightDifficultySchema,
	})
	.strict()
	.nullable();
export type SentenceResultLearningInsight = z.infer<typeof sentenceResultLearningInsightSchema>;
