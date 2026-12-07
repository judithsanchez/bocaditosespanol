import { z } from 'zod';
export const occurrenceInterpretationStateSchema = z.enum([
	'RESOLVED',
	'UNRESOLVED',
	'UNSUPPORTED',
	'PENDING',
	'FAILED',
]);
export type OccurrenceInterpretationState = z.infer<typeof occurrenceInterpretationStateSchema>;
