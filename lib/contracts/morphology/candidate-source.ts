import { z } from 'zod';
export const candidateSourceSchema = z.enum(['APERTIUM', 'UNIMORPH']);
export type CandidateSource = z.infer<typeof candidateSourceSchema>;
