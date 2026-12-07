import { id } from '../shared/id';
import { lessonPreparationResultUnavailableReasonSchema } from './unavailable-reason';
import { z } from 'zod';
export const lessonPreparationResultUnavailableSchema = z
	.object({
		requestId: id,
		songId: id,
		state: z.literal('UNAVAILABLE'),
		reason: lessonPreparationResultUnavailableReasonSchema,
	})
	.strict();
export type LessonPreparationResultUnavailable = z.infer<
	typeof lessonPreparationResultUnavailableSchema
>;
