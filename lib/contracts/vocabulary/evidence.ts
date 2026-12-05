import { z } from 'zod';
import { vocabularyTargetSchema } from './target';
import { vocabularyDistributionSchema } from './distribution';

export const vocabularyEvidenceSchema = vocabularyTargetSchema
	.extend({
		state: z.enum(['FOUND', 'NOT_FOUND', 'SOURCE_UNAVAILABLE']),
		scope: z.literal('LEMMA_POS'),
		// Distinct native rows remain separate; do not sum overlapping measurements.
		rows: z.array(
			z
				.object({
					sourceRow: z.number().int().positive(),
					nativeTag: z.string().min(1),
					distribution: vocabularyDistributionSchema,
				})
				.strict(),
		),
	})
	.strict()
	.superRefine((v, ctx) => {
		if ((v.state === 'FOUND') !== v.rows.length > 0)
			ctx.addIssue({ code: 'custom', message: 'Evidence state mismatch' });
		if (new Set(v.rows.map((r) => r.sourceRow)).size !== v.rows.length)
			ctx.addIssue({ code: 'custom', message: 'Duplicate source row' });
	});
export type VocabularyEvidence = z.infer<typeof vocabularyEvidenceSchema>;
