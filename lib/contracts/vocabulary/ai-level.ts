import { z } from 'zod';
export const aiVocabularyLevelEstimateSchema = z.enum([
	'BEGINNER',
	'INTERMEDIATE',
	'ADVANCED',
	'UNKNOWN',
]);
export type AiVocabularyLevelEstimate = z.infer<typeof aiVocabularyLevelEstimateSchema>;
