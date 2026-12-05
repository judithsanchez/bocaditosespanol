import { z } from 'zod';
export const timestamp = z.string().datetime();
export type Timestamp = z.infer<typeof timestamp>;
