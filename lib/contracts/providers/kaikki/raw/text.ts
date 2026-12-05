import { z } from 'zod';
export const text = z.string().min(1).max(8000);
export type Text = z.infer<typeof text>;
