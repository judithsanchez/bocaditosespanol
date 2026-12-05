import { z } from 'zod';
import { version } from '../shared/version';
export const excerptPolicySchema = z
	.object({
		version,
		maxWords: z.number().int().positive(),
		maxSentences: z.number().int().positive(),
	})
	.strict();
export type ExcerptPolicy = z.infer<typeof excerptPolicySchema>;
