import { z } from 'zod/v4';
export const tokenRunStartSchema = z
	.object({
		started: z.boolean(),
		runId: z.string().uuid(),
		recordId: z.number().int().positive().nullable(),
	})
	.strict();
export type TokenRunStart = z.infer<typeof tokenRunStartSchema>;
