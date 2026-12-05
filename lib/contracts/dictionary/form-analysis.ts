import { grammarSchema } from '../grammar/grammar';
import { id } from '../shared/id';
import { uniqueIds } from '../shared/unique-ids';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const formAnalysisSchema = z
	.object({
		id,
		entryId: id,
		formId: id,
		revisionId: id,
		grammar: grammarSchema,
		varietyIds: uniqueIds,
		evidenceIds,
	})
	.strict();
export type FormAnalysis = z.infer<typeof formAnalysisSchema>;
