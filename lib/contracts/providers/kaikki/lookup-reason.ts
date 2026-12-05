import { z } from 'zod';
export const dictionaryEvidenceLookupReasonSchema = z
	.enum([
		'UNSUPPORTED_LOOKUP',
		'NOT_IN_SAMPLE',
		'SOURCE_UNAVAILABLE',
		'INVALID_RECORDS',
		'NO_SPANISH_RECORDS',
	])
	.nullable();
export type DictionaryEvidenceLookupReason = z.infer<typeof dictionaryEvidenceLookupReasonSchema>;
