import { z } from 'zod/v4';
import { translationOutputSchema } from './output';
import { translationRunMetadataSchema } from './run-metadata';

export const userTranslationResultSchema = z
	.object({
		audience: z.literal('USER'),
		execution: z.literal('API'),
		songId: z.string().uuid(),
		// Opaque request identity, not an admin source revision or history ID.
		requestId: z.string().uuid(),
		targetLanguage: z.literal('en'),
		displayScope: z.enum(['EXCERPT', 'WHOLE_SONG']),
		metadata: translationRunMetadataSchema,
		output: translationOutputSchema,
	})
	.strict();
export type UserTranslationResult = z.infer<typeof userTranslationResultSchema>;
