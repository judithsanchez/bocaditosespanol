import { z } from 'zod';
import { recoveryProposalSchema } from '../persistence/recovery-proposal';
import { pageSchema } from './pagination';
import { entrySummarySchema } from './entry';
import { senseSchema } from '../dictionary/sense';
// A context digest is internal reuse metadata, not useful UI content.
export const proposalSummarySchema = recoveryProposalSchema
	.omit({ contextKey: true })
	.extend({
		state: z.enum(['CANDIDATE', 'ACCEPTED', 'REJECTED']),
		createdAt: z.string().datetime(),
	})
	.strict();
export const proposalPageSchema = pageSchema(proposalSummarySchema);
export const dashboardSchema = z
	.object({
		songs: z.number().int(),
		entries: z.number().int(),
		senses: z.number().int(),
		forms: z.number().int(),
		analyses: z.number().int(),
		candidateEntries: z.number().int(),
		candidateSenses: z.number().int(),
		candidateProposals: z.number().int(),
		translationRuns: z.number().int(),
	})
	.strict();

export const senseReviewPageSchema = pageSchema(
	senseSchema
		.pick({ id: true, entryId: true, state: true, meaningKind: true, englishTranslations: true })
		.extend({ entry: entrySummarySchema })
		.strict(),
);
