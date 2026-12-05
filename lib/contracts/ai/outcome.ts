import { z } from 'zod';
export const outcomeSchema = z.enum(['response', 'error', 'cancelled']);
export type Outcome = z.infer<typeof outcomeSchema>;
