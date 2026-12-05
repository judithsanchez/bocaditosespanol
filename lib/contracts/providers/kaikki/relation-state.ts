import { z } from 'zod';
export const dictionaryEvidenceRelationsStateSchema = z.enum([
	'AVAILABLE',
	'PARTIAL',
	'NOT_FOUND',
	'FAILED',
	'NOT_FOLLOWED',
]);
export type DictionaryEvidenceRelationsState = z.infer<
	typeof dictionaryEvidenceRelationsStateSchema
>;
