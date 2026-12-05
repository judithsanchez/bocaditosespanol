import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { count } from '../shared/count';
import { id } from '../shared/id';
import { text } from '../shared/text';
import { z } from 'zod';
export const entryIdentitySchema = z
	.object({
		id,
		language: z.literal('es'),
		lemma: text,
		partOfSpeech: partOfSpeechSchema,
		homographIndex: count,
	})
	.strict();
export type EntryIdentity = z.infer<typeof entryIdentitySchema>;
