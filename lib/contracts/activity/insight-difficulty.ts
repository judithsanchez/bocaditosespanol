import { z } from 'zod';
export const sentenceResultLearningInsightDifficultySchema = z
	.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT', 'MASTER'])
	.nullable();
export type SentenceResultLearningInsightDifficulty = z.infer<
	typeof sentenceResultLearningInsightDifficultySchema
>;
