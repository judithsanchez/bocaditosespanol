import { count } from '../shared/count';
import { grammarTopicCodeSchema } from './grammar-topic-code';
import { z } from 'zod';
export const topicCountSchema = z
	.object({
		topicCode: grammarTopicCodeSchema,
		occurrenceCount: count,
	})
	.strict();
export type TopicCount = z.infer<typeof topicCountSchema>;
