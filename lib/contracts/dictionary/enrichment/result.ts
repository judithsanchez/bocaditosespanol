import { id } from '../../shared/id';
import { wordEnrichmentResultSensesSchema } from './sense';
import { z } from 'zod';
// Provider-independent lexical-enrichment output. The adapter binds the requested entry,
// reconciles sense identities and attaches evidence; this is never a direct DB write.
export const wordEnrichmentResultSchema = z
	.object({
		requestId: id,
		entryId: id,
		senses: z
			.array(wordEnrichmentResultSensesSchema)
			.min(1)
			.refine(
				(xs) => new Set(xs.map((s) => s.senseKey)).size === xs.length,
				'Duplicate sense keys',
			),
	})
	.strict();
export type WordEnrichmentResult = z.infer<typeof wordEnrichmentResultSchema>;
