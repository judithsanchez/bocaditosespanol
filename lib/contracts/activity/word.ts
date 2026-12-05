import { activityWordTrueSchema } from './available-word';
import { activityWordFalseSchema } from './unavailable-word';
import { z } from 'zod';
export const activityWordSchema = z.discriminatedUnion('available', [
	activityWordTrueSchema,
	activityWordFalseSchema,
]);
export type ActivityWord = z.infer<typeof activityWordSchema>;
