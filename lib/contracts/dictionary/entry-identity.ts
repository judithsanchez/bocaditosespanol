import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { count } from '../shared/count';
import { id } from '../shared/id';
import { canonicalSpellingSchema } from '../shared/canonical-spelling';
import { z } from 'zod';
export const entryIdentitySchema = z
	.object({
		id,
		language: z.literal('es'),
		lemma: canonicalSpellingSchema,
		partOfSpeech: partOfSpeechSchema,
		homographIndex: count,
		state: z.enum(['CANDIDATE', 'ACCEPTED', 'REJECTED']).default('ACCEPTED'),
	})
	.strict();
export type EntryIdentity = z.infer<typeof entryIdentitySchema>;
