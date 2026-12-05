import { z } from 'zod';
import { balanceEventSchema } from './balance-event';
import { finishedEventSchema } from './finished-event';
import { reuseEventSchema } from './reuse-event';
import { startedEventSchema } from './started-event';
import { validationEventSchema } from './validation-event';
export const usageEventSchema = z.discriminatedUnion('type', [
	startedEventSchema,
	finishedEventSchema,
	validationEventSchema,
	reuseEventSchema,
	balanceEventSchema,
]);
export type UsageEvent = z.infer<typeof usageEventSchema>;
