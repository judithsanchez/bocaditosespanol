import { z } from 'zod';
export const dictionaryEvidenceLookupReasonSchema = z
	.enum([
		'UNSUPPORTED_LOOKUP',
		'NOT_IN_SAMPLE',
		'SOURCE_UNAVAILABLE',
		'CONNECTION_TIMEOUT',
		'NETWORK_ERROR',
		'HTTP_ERROR',
		'RATE_LIMITED',
		'RESPONSE_TOO_LARGE',
		'INVALID_RECORDS',
		'NO_SPANISH_RECORDS',
	])
	.nullable();
export type DictionaryEvidenceLookupReason = z.infer<typeof dictionaryEvidenceLookupReasonSchema>;
