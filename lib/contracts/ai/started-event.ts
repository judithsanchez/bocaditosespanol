import { z } from 'zod';
import { eventBase } from './event-base';
import { integer } from './integer';
import { modelId } from './model-id';
import { requestMetaSchema } from './request-meta';
export const startedEventSchema = z
	.object({
		...eventBase,
		type: z.literal('started'),
		attemptId: z.string().uuid(),
		...requestMetaSchema.shape,
		model: modelId,
		maxOutputTokens: integer,
	})
	.strict();
export type StartedEvent = z.infer<typeof startedEventSchema>;
