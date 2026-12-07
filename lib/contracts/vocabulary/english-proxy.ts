import { z } from 'zod';
import { vocabularyDistributionSchema } from './distribution';
export const englishProxySchema = z
	.object({
		englishLemma: z.string().min(1),
		dictionaryEntryKey: z.string().min(1),
		dictionarySenseKey: z.string().min(1),
		sourceGloss: z.string().min(1),
		matchMethod: z.literal('EXACT_WHOLE_GLOSS_POS'),
		status: z.literal('CANDIDATE'),
		sourceRow: z.number().int().positive(),
		nativeTag: z.string().min(1),
		distribution: vocabularyDistributionSchema,
	})
	.strict();
export type EnglishProxy = z.infer<typeof englishProxySchema>;
