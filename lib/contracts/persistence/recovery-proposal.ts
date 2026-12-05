import { z } from 'zod';
import { canonicalSpellingSchema } from '../shared/canonical-spelling';
import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { id } from '../shared/id';
export const recoveryProposalSchema = z
	.object({
		id,
		spelling: canonicalSpellingSchema,
		standardForm: canonicalSpellingSchema,
		lemma: canonicalSpellingSchema,
		partOfSpeech: partOfSpeechSchema,
		lexicalKind: z.enum(['LEXICAL', 'PROPER_NAME']),
		nameKind: z.string().nullable(),
		relation: z.enum(['SAME_FORM', 'COLLOQUIAL_SPELLING', 'POSSIBLE_TYPO']),
		state: z.literal('CANDIDATE'),
		contextKey: z.string().regex(/^[a-f0-9]{64}$/),
		sourceName: z.string().min(1),
	})
	.strict();
export type RecoveryProposal = z.infer<typeof recoveryProposalSchema>;
