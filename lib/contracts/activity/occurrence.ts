import { count } from '../shared/count';
import { id } from '../shared/id';
import { uniqueIds } from '../shared/unique-ids';
import { z } from 'zod';
export const occurrenceSchema = z
	.object({
		occurrenceId: id,
		sentenceId: id,
		surface: z.string().min(1),
		start: count,
		end: count,
		candidateAnalysisIds: uniqueIds,
	})
	.strict();
export type Occurrence = z.infer<typeof occurrenceSchema>;
