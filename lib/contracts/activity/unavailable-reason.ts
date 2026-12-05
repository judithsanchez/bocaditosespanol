import { z } from 'zod';
export const lessonPreparationResultUnavailableReasonSchema = z.enum([
	'SOURCE_UNAVAILABLE',
	'TRANSLATION_FAILED',
	'INSIGHT_ANALYSIS_FAILED',
	'NO_SUITABLE_EXCERPT',
]);
export type LessonPreparationResultUnavailableReason = z.infer<
	typeof lessonPreparationResultUnavailableReasonSchema
>;
