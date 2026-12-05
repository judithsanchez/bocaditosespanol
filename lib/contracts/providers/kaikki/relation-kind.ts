import { z } from 'zod';
export const dictionaryEvidenceRelationsKindSchema = z.enum(['FORM_OF', 'ALT_OF']);
export type DictionaryEvidenceRelationsKind = z.infer<typeof dictionaryEvidenceRelationsKindSchema>;
