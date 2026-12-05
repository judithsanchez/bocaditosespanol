import { z } from 'zod';
export const version = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/);
export type Version = z.infer<typeof version>;
