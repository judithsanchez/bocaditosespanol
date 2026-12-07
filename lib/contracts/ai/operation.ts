import { z } from 'zod';
export const operation = z.enum(['catalogue', 'dictionary', 'lesson', 'diagnostic']);
export type Operation = z.infer<typeof operation>;
