import { z } from 'zod';
export const tierSchema = z.enum(['standard', 'priority', 'batch']).nullable();
export type Tier = z.infer<typeof tierSchema>;
