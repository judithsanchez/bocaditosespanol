import { z } from 'zod';
export const grammarTopicStateSchema = z.enum([
	'PENDING',
	'READY',
	'UNRESOLVED',
	'UNSUPPORTED',
	'FAILED',
]);
export type GrammarTopicState = z.infer<typeof grammarTopicStateSchema>;
