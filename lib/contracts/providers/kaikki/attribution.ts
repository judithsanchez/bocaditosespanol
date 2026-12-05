import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceAttributionSchema = z
	.object({
		source: z.literal('Kaikki / English Wiktionary'),
		licenseUrl: z.string().url(),
		changes: text,
	})
	.strict();
export type DictionaryEvidenceAttribution = z.infer<typeof dictionaryEvidenceAttributionSchema>;
