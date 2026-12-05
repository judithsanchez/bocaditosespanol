import { z } from 'zod';

// Temporary request diagnostics only; never part of a dictionary entry.
export const dictionaryLookupFailureSchema = z
	.object({
		httpStatus: z.number().int().min(400).max(599).nullable(),
		retryAfterMs: z.number().int().nonnegative().safe().nullable(),
	})
	.strict();
export type DictionaryLookupFailure = z.infer<typeof dictionaryLookupFailureSchema>;
