import { feature } from '../grammar/feature';
import { id } from '../shared/id';
import { occurrenceInterpretationRoleSchema } from './occurrence-interpretation-role';
import { occurrenceInterpretationStateSchema } from './occurrence-interpretation-state';
import { z } from 'zod';
export const occurrenceInterpretationSchema = z
	.object({
		occurrenceId: id,
		state: occurrenceInterpretationStateSchema,
		selectedAnalysisId: id.nullable(),
		selectedProposalId: id.nullable(),
		// Contextual facts are never global flags on the dictionary entry.
		role: feature(occurrenceInterpretationRoleSchema),
		reflexive: feature(z.boolean()),
		reciprocal: feature(z.boolean()),
	})
	.strict()
	.superRefine((v, ctx) => {
		const chosen = Number(v.selectedAnalysisId !== null) + Number(v.selectedProposalId !== null);
		if (chosen !== (v.state === 'RESOLVED' ? 1 : 0))
			ctx.addIssue({
				code: 'custom',
				message: 'Resolved interpretation selects exactly one candidate',
			});
	});
export type OccurrenceInterpretation = z.infer<typeof occurrenceInterpretationSchema>;
