import { z } from 'zod';
export const enrichmentStageSchema = z.enum(['MORPHOLOGY', 'MEANINGS', 'USAGE']);
export type EnrichmentStage = z.infer<typeof enrichmentStageSchema>;
