import { wordSpan } from './word-span';
import { z } from 'zod';
export const activityWordFalseSchema = z
	.object({ ...wordSpan, available: z.literal(false) })
	.strict();
export type ActivityWordFalse = z.infer<typeof activityWordFalseSchema>;
