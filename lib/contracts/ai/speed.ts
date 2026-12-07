import { z } from 'zod';
export const speedSchema = z.enum(['standard', 'fast']).nullable();
export type Speed = z.infer<typeof speedSchema>;
