import { dictionaryEvidenceEntrySchema } from './entry';
import { dictionaryEvidenceLookupReasonSchema } from './lookup-reason';
import { dictionaryEvidenceLookupStateSchema } from './lookup-state';
import { dictionaryEvidenceLookupProvenanceSchema } from './provenance';
import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceLookupSchema = z
	.object({
		word: text,
		state: dictionaryEvidenceLookupStateSchema,
		reason: dictionaryEvidenceLookupReasonSchema,
		entries: z.array(dictionaryEvidenceEntrySchema),
		invalidRecords: z.number().int().nonnegative(),
		provenance: dictionaryEvidenceLookupProvenanceSchema,
	})
	.strict();
export type DictionaryEvidenceLookup = z.infer<typeof dictionaryEvidenceLookupSchema>;
