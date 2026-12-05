import { z } from 'zod';
import { eventBase } from './event-base';
export const balanceEventSchema = z
	.object({
		...eventBase,
		type: z.literal('balance'),
		amountUsd: z.number().finite().nonnegative(),
		source: z.literal('user_reported'),
	})
	.strict();
export type BalanceEvent = z.infer<typeof balanceEventSchema>;
