import { z } from 'zod';
export const dictionaryEvidenceEntrySensesKindSchema = z.enum([
	'LEXICAL_GLOSS',
	'FORM_REFERENCE',
	'NO_GLOSS',
]);
export type DictionaryEvidenceEntrySensesKind = z.infer<
	typeof dictionaryEvidenceEntrySensesKindSchema
>;
