import { count } from '../shared/count';
import { countingPolicySchema } from './counting-policy';
import { topicCountSchema } from './topic-count';
import { z } from 'zod';
export const grammarSummarySchema = z
	.object({
		countingPolicy: countingPolicySchema,
		countedWordCount: count,
		topics: z.array(
			topicCountSchema
				.extend({
					occurrencesPer100Words: z.number().nonnegative().nullable(),
				})
				.strict(),
		),
	})
	.strict();
export type GrammarSummary = z.infer<typeof grammarSummarySchema>;
