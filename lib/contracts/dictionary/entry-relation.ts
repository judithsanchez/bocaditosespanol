import { decisionStateSchema } from '../shared/decision-state';
import { entryRelationKindSchema } from '../shared/entry-relation-kind';
import { id } from '../shared/id';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const entryRelationSchema = z
	.object({
		sourceEntryId: id,
		targetEntryId: id,
		kind: entryRelationKindSchema,
		state: decisionStateSchema,
		evidenceIds,
	})
	.strict()
	.refine((v) => v.sourceEntryId !== v.targetEntryId, 'An entry relation cannot point to itself');
export type EntryRelation = z.infer<typeof entryRelationSchema>;
