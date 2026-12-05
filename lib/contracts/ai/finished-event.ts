import { z } from 'zod';
import { eventBase } from './event-base';
import { integer } from './integer';
import { modelId } from './model-id';
import { outcomeSchema } from './outcome';
import { usageSchema } from './usage';
export const finishedEventSchema = z
	.object({
		...eventBase,
		type: z.literal('finished'),
		attemptId: z.string().uuid(),
		outcome: outcomeSchema,
		model: modelId,
		durationMs: integer,
		status: z.number().int().min(100).max(599).nullable(),
		usage: usageSchema.nullable(),
		estimatedUsd: z.number().finite().nonnegative().nullable(),
		priceVersion: z
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/)
			.nullable(),
	})
	.strict();
export type FinishedEvent = z.infer<typeof finishedEventSchema>;
