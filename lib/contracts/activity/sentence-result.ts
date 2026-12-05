import { id } from '../shared/id';
import { text } from '../shared/text';
import { sentenceResultLearningInsightSchema } from './learning-insight';
import { sentenceResultInterpretationSchema } from './sentence-result-interpretation';
import { z } from 'zod';
export const sentenceResultSchema = z
	.object({
		sentenceId: id,
		literalEnglish: text,
		naturalEnglish: text,
		interpretation: sentenceResultInterpretationSchema,
		// A completed analysis may correctly produce no insight.
		learningInsight: sentenceResultLearningInsightSchema,
	})
	.strict();
export type SentenceResult = z.infer<typeof sentenceResultSchema>;
