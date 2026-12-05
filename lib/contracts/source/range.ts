import { z } from 'zod';
export const rangeSchema = z
	.object({ start: z.number().int().nonnegative(), end: z.number().int().positive() })
	.strict();
export type SourceRange = z.infer<typeof rangeSchema>;
