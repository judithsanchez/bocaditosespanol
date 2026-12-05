import { z } from 'zod';
export const dictionaryEvidenceLookupProvenanceSchema = z
	.object({
		url: z.string().url(),
		wiktionaryUrl: z.string().url(),
		retrievedAt: z.string().datetime(),
		sha256: z
			.string()
			.regex(/^[a-f0-9]{64}$/)
			.nullable(),
	})
	.strict()
	.nullable();
export type DictionaryEvidenceLookupProvenance = z.infer<
	typeof dictionaryEvidenceLookupProvenanceSchema
>;
