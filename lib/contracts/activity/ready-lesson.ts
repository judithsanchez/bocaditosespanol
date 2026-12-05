import { id } from '../shared/id';
import { grammarTopicCodeSchema } from '../song/grammar-topic-code';
import { activityResponseSchema } from './response';
import { z } from 'zod';
export const lessonPreparationResultReadySchema = z
	.object({
		requestId: id,
		state: z.literal('READY'),
		activity: activityResponseSchema,
		matchedTopicCodes: z
			.array(grammarTopicCodeSchema)
			.refine((xs) => new Set(xs).size === xs.length, 'Duplicate matched topics'),
	})
	.strict();
export type LessonPreparationResultReady = z.infer<typeof lessonPreparationResultReadySchema>;
