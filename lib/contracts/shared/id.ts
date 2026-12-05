import { z } from 'zod';
export const id = z.string().uuid();
export type Id = z.infer<typeof id>;
