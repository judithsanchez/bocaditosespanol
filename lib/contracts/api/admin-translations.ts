import { z } from 'zod/v4';
import { translationRunMetadataSchema } from '../translation/run-metadata';
import { adminLyricRevisionSchema } from '../translation/admin-source';
import { adminTranslationRunSchema } from '../translation/admin-run';
export const sourceSummarySchema = z
	.object({
		id: z.string().uuid(),
		songId: z.string().uuid(),
		createdAt: z.string().datetime(),
		sentenceCount: z.number().int().nonnegative(),
		translationRunCount: z.number().int().nonnegative(),
	})
	.strict();
export const sourcePageSchema = z
	.object({ items: z.array(sourceSummarySchema), nextCursor: z.string().uuid().nullable() })
	.strict();
export const translationSummarySchema = z
	.object({
		id: z.string().uuid(),
		sourceRevisionId: z.string().uuid(),
		metadata: translationRunMetadataSchema,
		status: z.enum(['COMPLETE', 'NEEDS_REVIEW', 'FAILED']),
		sentenceCount: z.number().int().nonnegative(),
		explanationCount: z.number().int().nonnegative(),
		flaggedSentenceCount: z.number().int().nonnegative(),
	})
	.strict();
export const translationPageSchema = z
	.object({ items: z.array(translationSummarySchema), nextCursor: z.string().uuid().nullable() })
	.strict();
export const savedTranslationSchema = z
	.object({ source: adminLyricRevisionSchema, run: adminTranslationRunSchema })
	.strict();
