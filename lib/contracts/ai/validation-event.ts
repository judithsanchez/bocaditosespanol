import { z } from 'zod';
import { eventBase } from './event-base';
export const validationEventSchema = z
	.object({
		...eventBase,
		type: z.literal('validation'),
		attemptId: z.string().uuid(),
		accepted: z.boolean(),
	})
	.strict();
export type ValidationEvent = z.infer<typeof validationEventSchema>;
