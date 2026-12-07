import { z } from 'zod';
import { vocabularyTargetSchema } from './target';
import { englishProxySchema } from './english-proxy';
export const englishProxyEntrySchema = vocabularyTargetSchema
	.extend({
		state: z.enum(['FOUND', 'NO_MATCH', 'SOURCE_UNAVAILABLE']),
		candidates: z.array(englishProxySchema),
	})
	.strict()
	.superRefine((v, ctx) => {
		if ((v.state === 'FOUND') !== v.candidates.length > 0)
			ctx.addIssue({ code: 'custom', message: 'Proxy state mismatch' });
	});
export type EnglishProxyEntry = z.infer<typeof englishProxyEntrySchema>;
