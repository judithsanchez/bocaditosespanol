import { z } from 'zod';
export const countingPolicySchema = z.enum(['UNIQUE_PASSAGES']);
export type CountingPolicy = z.infer<typeof countingPolicySchema>;
