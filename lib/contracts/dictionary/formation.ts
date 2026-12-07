import { grammarSchema } from '../grammar/grammar';
import { decisionStateSchema } from '../shared/decision-state';
import { formationKindSchema } from '../shared/formation-kind';
import { id } from '../shared/id';
import { uniqueIds } from '../shared/unique-ids';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const formationSchema = z
	.object({
		id,
		formId: id,
		entryId: id,
		kind: formationKindSchema,
		state: decisionStateSchema,
		grammar: grammarSchema,
		senseIds: uniqueIds,
		evidenceIds,
	})
	.strict();
export type Formation = z.infer<typeof formationSchema>;
