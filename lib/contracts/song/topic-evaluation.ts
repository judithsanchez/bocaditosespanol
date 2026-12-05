import { z } from 'zod';
import { id } from '../shared/id';
import { grammarTopicCodeSchema } from './grammar-topic-code';
import { grammarTopicStateSchema } from './grammar-topic-state';
import { topicMatchSchema } from './topic-match';
export const topicEvaluationSchema = z
	.object({
		topicCode: grammarTopicCodeSchema,
		state: grammarTopicStateSchema,
		coveredPassageIds: z.array(id),
		// Temporary recognition units. A compound construction occupies one span.
		matches: z.array(topicMatchSchema),
	})
	.strict();
export type TopicEvaluation = z.infer<typeof topicEvaluationSchema>;
