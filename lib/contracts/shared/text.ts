import { z } from 'zod';
export const text = z.string().trim().min(1);
export type Text = z.infer<typeof text>;
