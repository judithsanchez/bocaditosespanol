import { completionStateSchema } from '../shared/completion-state';
import { enrichmentStageSchema } from '../shared/enrichment-stage';
import { uniqueIds } from '../shared/unique-ids';
import { z } from 'zod';
export const enrichmentSchema = z
	.object({
		stage: enrichmentStageSchema,
		state: completionStateSchema,
		completedAt: z.string().datetime().nullable(),
		evidenceIds: uniqueIds,
	})
	.strict()
	.superRefine((v, ctx) => {
		const terminalAnalysis = ['COMPLETE', 'UNRESOLVED', 'UNSUPPORTED'].includes(v.state);
		if (terminalAnalysis !== (v.completedAt !== null)) {
			ctx.addIssue({
				code: 'custom',
				message: 'Only completed analysis has a completion timestamp',
			});
		}
		if (terminalAnalysis && !v.evidenceIds.length)
			ctx.addIssue({ code: 'custom', message: 'Analysis requires evidence' });
	});
export type Enrichment = z.infer<typeof enrichmentSchema>;
