import { count } from '../shared/count';
import { grammarTopicCodeSchema } from './grammar-topic-code';
import { grammarTopicStateSchema } from './grammar-topic-state';
import { z } from 'zod';
// READY means this predicate was evaluated over the full agreed counting scope.
// Other states never carry a partial/guessed count, including an invented zero.
export const grammarTopicResultSchema = z
	.object({
		topicCode: grammarTopicCodeSchema,
		state: grammarTopicStateSchema,
		occurrenceCount: count.nullable(),
	})
	.strict()
	.superRefine((row, ctx) => {
		if ((row.state === 'READY') !== (row.occurrenceCount !== null)) {
			ctx.addIssue({ code: 'custom', message: 'Only READY topics carry an exact count' });
		}
	});
export type GrammarTopicResult = z.infer<typeof grammarTopicResultSchema>;
