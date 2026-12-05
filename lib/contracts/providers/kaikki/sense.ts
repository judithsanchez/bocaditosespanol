import { referenceSchema } from './reference';
import { dictionaryEvidenceEntrySensesKindSchema } from './sense-kind';
import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceEntrySensesSchema = z
	.object({
		key: text,
		sourceSenseIds: z.array(text),
		kind: dictionaryEvidenceEntrySensesKindSchema,
		englishGlosses: z.array(text),
		tags: z.array(text),
		rawTags: z.array(text),
		topics: z.array(text),
		references: z.array(referenceSchema),
	})
	.strict();
export type DictionaryEvidenceEntrySenses = z.infer<typeof dictionaryEvidenceEntrySensesSchema>;
