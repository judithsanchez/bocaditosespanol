import { id } from '../shared/id';
import { catalogueFilterSchema } from './catalogue-filter';
import { z } from 'zod';
// Created after the learner selects a song. The backend selects excerpts from
// transient lyrics under its configured owner policy; learners do not submit text.
export const lessonPreparationRequestSchema = z
	.object({
		requestId: id,
		songId: id,
		focus: catalogueFilterSchema.nullable(),
	})
	.strict();
export type LessonPreparationRequest = z.infer<typeof lessonPreparationRequestSchema>;
