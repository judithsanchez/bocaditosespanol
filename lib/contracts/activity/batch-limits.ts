import { z } from 'zod';
export const batchLimitsSchema = z
	.object({ maxSentences: z.number().int().positive(), maxCharacters: z.number().int().positive() })
	.strict();
export type BatchLimits = z.infer<typeof batchLimitsSchema>;
