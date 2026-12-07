import { z } from 'zod';
import { nominal } from './nominal';
import { person } from './features/person';
import { grammaticalCaseFeatureSchema } from './features/grammatical-case';
// Feature evidence for an attached object; no guessed spelling or lemma.
export const attachedPronounSchema = z
	.object({
		...nominal,
		person,
		grammaticalCase: grammaticalCaseFeatureSchema,
	})
	.strict();
export type AttachedPronoun = z.infer<typeof attachedPronounSchema>;
