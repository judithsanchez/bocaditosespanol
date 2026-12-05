import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { id } from '../shared/id';
import { text } from '../shared/text';
import { dictionaryResponseFormsSchema } from './response/form';
import { dictionaryResponseFormationsSchema } from './response/formation';
import { publicSenseSchema } from './response/sense';
import { dictionaryResponseVariantsSchema } from './response/variant';
import { z } from 'zod';
export const dictionaryResponseSchema = z
	.object({
		id,
		lemma: text,
		partOfSpeech: partOfSpeechSchema,
		senses: z.array(publicSenseSchema),
		forms: z.array(dictionaryResponseFormsSchema),
		variants: z.array(dictionaryResponseVariantsSchema),
		formations: z.array(dictionaryResponseFormationsSchema),
	})
	.strict();
export type DictionaryResponse = z.infer<typeof dictionaryResponseSchema>;
