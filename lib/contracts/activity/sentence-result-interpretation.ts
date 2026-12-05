import { z } from 'zod';
export const sentenceResultInterpretationSchema = z.enum(['SUPPORTED', 'AMBIGUOUS']);
export type SentenceResultInterpretation = z.infer<typeof sentenceResultInterpretationSchema>;
