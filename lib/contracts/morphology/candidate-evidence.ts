import { z } from 'zod';
import { sourceEvidenceSchema } from '../dictionary/source-evidence';
import { candidateSourceSchema } from './candidate-source';
export const evidenceSchema = sourceEvidenceSchema.omit({ id: true, recordKey: true }).extend({
	kind: z.literal('PROGRAMMATIC'),
	sourceName: candidateSourceSchema,
});
export type Evidence = z.infer<typeof evidenceSchema>;
