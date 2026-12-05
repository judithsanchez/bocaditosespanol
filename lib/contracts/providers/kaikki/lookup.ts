import { dictionaryEvidenceEntrySchema } from './entry';
import { dictionaryEvidenceLookupReasonSchema } from './lookup-reason';
import { dictionaryEvidenceLookupStateSchema } from './lookup-state';
import { dictionaryEvidenceLookupProvenanceSchema } from './provenance';
import { text } from './text';
import { dictionaryLookupFailureSchema } from './failure';
import { z } from 'zod';
export const dictionaryEvidenceLookupSchema = z
	.object({
		word: text,
		state: dictionaryEvidenceLookupStateSchema,
		reason: dictionaryEvidenceLookupReasonSchema,
		entries: z.array(dictionaryEvidenceEntrySchema),
		invalidRecords: z.number().int().nonnegative(),
		provenance: dictionaryEvidenceLookupProvenanceSchema,
		failure: dictionaryLookupFailureSchema.nullable().default(null),
	})
	.strict()
	.superRefine((v, ctx) => {
		if (v.failure && v.state !== 'FAILED')
			ctx.addIssue({ code: 'custom', message: 'Only failed requests carry transport diagnostics' });
	});
export type DictionaryEvidenceLookup = z.infer<typeof dictionaryEvidenceLookupSchema>;
