import { z } from 'zod';
export const integer = z.number().int().nonnegative().safe();
export type Integer = z.infer<typeof integer>;
