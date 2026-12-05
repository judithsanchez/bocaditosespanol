import { z } from 'zod';
import { apertiumAnalysisRowSchema } from './analysis-row';

export const apertiumAnalysisResponseSchema = z.array(apertiumAnalysisRowSchema);
export type ApertiumAnalysisResponse = z.infer<typeof apertiumAnalysisResponseSchema>;
