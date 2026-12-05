import { z } from 'zod';

export const VOCABULARY_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
const measurement = z
	.object({
		normalizedFrequency: z.number().finite().nonnegative(),
		documentCount: z.number().int().nonnegative().safe(),
	})
	.strict();
export const vocabularyDistributionSchema = z
	.object({
		A1: measurement,
		A2: measurement,
		B1: measurement,
		B2: measurement,
		C1: measurement,
		total: measurement,
	})
	.strict()
	.superRefine((d, ctx) => {
		if (VOCABULARY_LEVELS.some((l) => d[l].documentCount > d.total.documentCount))
			ctx.addIssue({ code: 'custom', message: 'Level document count exceeds total' });
	});
export type VocabularyDistribution = z.infer<typeof vocabularyDistributionSchema>;
