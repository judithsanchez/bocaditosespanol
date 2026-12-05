import { z } from 'zod';
export const count = z.number().int().min(0).max(2147483647);
export type Count = z.infer<typeof count>;
