import { z } from 'zod';
import { entryIdentitySchema } from '../dictionary/entry-identity';
import { enrichmentSchema } from '../dictionary/enrichment';
import { morphologyRevisionSchema } from '../dictionary/morphology-revision';
import { pageSchema } from './pagination';
export const entrySummarySchema = entryIdentitySchema.omit({ language: true });
export const entryPageSchema = pageSchema(entrySummarySchema);
export const entryDetailSchema = z
	.object({
		identity: entryIdentitySchema,
		createdAt: z.string().datetime(),
		updatedAt: z.string().datetime(),
		morphology: morphologyRevisionSchema.nullable(),
		enrichment: z.array(enrichmentSchema),
		counts: z
			.object({
				senses: z.number().int(),
				analyses: z.number().int(),
				variants: z.number().int(),
				formations: z.number().int(),
				outgoingRelations: z.number().int(),
				incomingRelations: z.number().int(),
			})
			.strict(),
	})
	.strict();
export type EntrySummary = z.infer<typeof entrySummarySchema>;
