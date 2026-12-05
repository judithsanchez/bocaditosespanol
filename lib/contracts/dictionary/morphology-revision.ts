import { count } from '../shared/count';
import { coverageStateSchema } from '../shared/coverage-state';
import { id } from '../shared/id';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const morphologyRevisionSchema = z
	.object({
		id,
		entryId: id,
		coverage: coverageStateSchema,
		importedAnalysisCount: count,
		schemaVersion: z.literal('lexical-v1'),
		importedAt: z.string().datetime(),
		evidenceIds,
	})
	.strict();
export type MorphologyRevision = z.infer<typeof morphologyRevisionSchema>;
