import { z } from 'zod';
export const assessmentSchema = z.enum(['YES', 'NO', 'UNKNOWN']);
export type Assessment = z.infer<typeof assessmentSchema>;
