import { z } from 'zod';
import { integer } from './integer';
import { operation } from './operation';
export const requestMetaSchema = z
	.object({
		runId: z.string().uuid(),
		operation,
		attempt: z.number().int().positive().safe(),
		items: integer,
		promptVersion: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/),
	})
	.strict();
export type RequestMeta = z.infer<typeof requestMetaSchema>;
