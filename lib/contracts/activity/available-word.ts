import { dictionaryMinimumSchema } from '../dictionary/minimum';
import { wordSpan } from './word-span';
import { z } from 'zod';
export const activityWordTrueSchema = z
	.object({
		...wordSpan,
		available: z.literal(true),
		entries: z.array(dictionaryMinimumSchema).min(1),
	})
	.strict();
export type ActivityWordTrue = z.infer<typeof activityWordTrueSchema>;
