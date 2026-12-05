import { z } from 'zod';
export const lemmaParadigmStateSchema = z.enum([
	'AVAILABLE',
	'MISSING',
	'UNSUPPORTED_POS',
	'FAILED',
]);
export type LemmaParadigmState = z.infer<typeof lemmaParadigmStateSchema>;
