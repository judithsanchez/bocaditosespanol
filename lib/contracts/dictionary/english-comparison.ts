import { assessmentSchema } from '../shared/assessment';
import { id } from '../shared/id';
import { text } from '../shared/text';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const englishComparisonSchema = z
	.object({
		id,
		englishWord: text,
		cognate: assessmentSchema,
		falseFriend: assessmentSchema,
		evidenceIds,
	})
	.strict();
export type EnglishComparison = z.infer<typeof englishComparisonSchema>;
