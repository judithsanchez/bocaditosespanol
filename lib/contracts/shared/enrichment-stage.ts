import { z } from 'zod';
export const enrichmentStageSchema = z.enum([
	'MORPHOLOGY',
	'MEANINGS',
	'USAGE',
	'ENGLISH_COMPARISONS',
]);
export type EnrichmentStage = z.infer<typeof enrichmentStageSchema>;
