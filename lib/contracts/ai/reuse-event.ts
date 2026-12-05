import { z } from 'zod';
import { eventBase } from './event-base';
import { integer } from './integer';
import { operation } from './operation';
export const reuseEventSchema = z
	.object({
		...eventBase,
		type: z.literal('reuse'),
		runId: z.string().uuid(),
		operation,
		items: integer,
	})
	.strict();
export type ReuseEvent = z.infer<typeof reuseEventSchema>;
