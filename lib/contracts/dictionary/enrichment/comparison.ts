import { assessmentSchema } from '../../shared/assessment';
import { text } from '../../shared/text';
import { z } from 'zod';
export const wordEnrichmentResultSensesComparisonsSchema = z
	.object({ englishWord: text, cognate: assessmentSchema, falseFriend: assessmentSchema })
	.strict();
export type WordEnrichmentResultSensesComparisons = z.infer<
	typeof wordEnrichmentResultSensesComparisonsSchema
>;
