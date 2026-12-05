import { z } from 'zod';
export const wordResolutionStateSchema = z.enum([
	'SUPPORTED',
	'PENDING',
	'UNRESOLVED',
	'UNSUPPORTED',
	'FAILED',
	'FLAGGED',
]);
export type WordResolutionState = z.infer<typeof wordResolutionStateSchema>;
