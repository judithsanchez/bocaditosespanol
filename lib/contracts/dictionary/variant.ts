import { decisionStateSchema } from '../shared/decision-state';
import { id } from '../shared/id';
import { uniqueIds } from '../shared/unique-ids';
import { variantKindSchema } from '../shared/variant-kind';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const variantSchema = z
	.object({
		id,
		formId: id,
		entryId: id,
		targetAnalysisId: id.nullable(),
		targetFormationId: id.nullable(),
		kind: variantKindSchema,
		state: decisionStateSchema,
		senseIds: uniqueIds,
		evidenceIds,
	})
	.strict()
	.refine(
		(v) => Number(v.targetAnalysisId !== null) + Number(v.targetFormationId !== null) === 1,
		'A variant needs exactly one analysis or formation target',
	);
export type Variant = z.infer<typeof variantSchema>;
