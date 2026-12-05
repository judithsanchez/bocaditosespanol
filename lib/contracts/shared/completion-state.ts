import { z } from 'zod';
export const completionStateSchema = z.enum([
	'PENDING',
	'COMPLETE',
	'UNRESOLVED',
	'UNSUPPORTED',
	'FAILED',
]);
export type CompletionState = z.infer<typeof completionStateSchema>;
