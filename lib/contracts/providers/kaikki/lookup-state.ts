import { z } from 'zod';
export const dictionaryEvidenceLookupStateSchema = z.enum([
	'FOUND',
	'PARTIAL',
	'NOT_FOUND',
	'FAILED',
	'SKIPPED',
]);
export type DictionaryEvidenceLookupState = z.infer<typeof dictionaryEvidenceLookupStateSchema>;
