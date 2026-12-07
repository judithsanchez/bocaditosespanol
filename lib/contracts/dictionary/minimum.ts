import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { id } from '../shared/id';
import { text } from '../shared/text';
import { dictionaryMinimumSensesSchema } from './minimum-sense';
import { z } from 'zod';
// Accepted independent facts only. This is a minimum projection, not a claim that
// every enrichment stage is COMPLETE or that a contextual sense was selected.
export const dictionaryMinimumSchema = z
	.object({
		entryId: id,
		lemma: text,
		partOfSpeech: partOfSpeechSchema,
		senses: z.array(dictionaryMinimumSensesSchema).min(1),
	})
	.strict();
export type DictionaryMinimum = z.infer<typeof dictionaryMinimumSchema>;
