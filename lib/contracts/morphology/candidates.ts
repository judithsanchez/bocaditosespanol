import { z } from 'zod';
import { morphologyCandidateSchema } from './candidate';
import { candidateExclusionsSchema } from './candidate-exclusions';
export const morphologyCandidatesSchema = z
	.object({
		// A source listing is not proof of complete or linguistically verified coverage.
		coverage: z.literal('PARTIAL'),
		candidates: z.array(morphologyCandidateSchema),
		excluded: candidateExclusionsSchema,
	})
	.strict();
export type MorphologyCandidates = z.infer<typeof morphologyCandidatesSchema>;
