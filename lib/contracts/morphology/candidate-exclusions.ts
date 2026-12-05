import { z } from 'zod';
export const candidateExclusionsSchema = z
	.object({
		unmappedReadings: z.number().int().nonnegative(),
		multiComponentReadings: z.number().int().nonnegative(),
		unmappedFeatures: z.number().int().nonnegative(),
		nonLexicalLabels: z.number().int().nonnegative(),
	})
	.strict();
export type CandidateExclusions = z.infer<typeof candidateExclusionsSchema>;
