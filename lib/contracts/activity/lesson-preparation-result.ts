import { lessonPreparationResultReadySchema } from './ready-lesson';
import { lessonPreparationResultUnavailableSchema } from './unavailable-lesson';
import { z } from 'zod';
// A failed word is represented inside a READY lesson. Missing required sentence
// results fail validation above; the orchestrator returns a safe lesson failure instead.
export const lessonPreparationResultSchema = z.discriminatedUnion('state', [
	lessonPreparationResultReadySchema,
	lessonPreparationResultUnavailableSchema,
]);
export type LessonPreparationResult = z.infer<typeof lessonPreparationResultSchema>;
