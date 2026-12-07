import { z } from 'zod';
import { grammarSchema } from '../grammar/grammar';
import { evidenceSchema } from './candidate-evidence';
import { spelling } from './candidate-spelling';
export const morphologyCandidateSchema = z
	.object({
		state: z.literal('CANDIDATE'),
		language: z.literal('es'),
		lemma: spelling,
		spelling,
		grammar: grammarSchema,
		evidence: z.array(evidenceSchema).min(1),
	})
	.strict();
export type MorphologyCandidate = z.infer<typeof morphologyCandidateSchema>;
