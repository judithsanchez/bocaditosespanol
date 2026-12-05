import { partOfSpeechSchema } from '../../grammar/part-of-speech';
import { dictionaryEvidenceEntryFormsSchema } from './form';
import { dictionaryEvidenceEntrySensesSchema } from './sense';
import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceEntrySchema = z
	.object({
		key: text,
		word: text,
		nativePos: text,
		partOfSpeech: partOfSpeechSchema.nullable(),
		etymologyNumber: text.nullable(),
		senses: z.array(dictionaryEvidenceEntrySensesSchema),
		forms: z.array(dictionaryEvidenceEntryFormsSchema),
	})
	.strict();
export type DictionaryEvidenceEntry = z.infer<typeof dictionaryEvidenceEntrySchema>;
