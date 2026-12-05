import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceEntryFormsSchema = z
	.object({ form: text, tags: z.array(text), rawTags: z.array(text) })
	.strict();
export type DictionaryEvidenceEntryForms = z.infer<typeof dictionaryEvidenceEntryFormsSchema>;
