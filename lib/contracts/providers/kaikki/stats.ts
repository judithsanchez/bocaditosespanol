import { z } from 'zod';
export const dictionaryEvidenceStatsSchema = z
	.object({
		requested: z.number().int().nonnegative(),
		reused: z.number().int().nonnegative(),
		found: z.number().int().nonnegative(),
		partial: z.number().int().nonnegative(),
		notFound: z.number().int().nonnegative(),
		failed: z.number().int().nonnegative(),
		skipped: z.number().int().nonnegative(),
		entries: z.number().int().nonnegative(),
		lexicalSenses: z.number().int().nonnegative(),
		referenceSenses: z.number().int().nonnegative(),
		unsupportedPos: z.number().int().nonnegative(),
	})
	.strict();
export type DictionaryEvidenceStats = z.infer<typeof dictionaryEvidenceStatsSchema>;
