import { z } from 'zod/v4';
import { tokenRunResultSchema } from './result';
/** Compact UI status: no words, lyrics or diagnostics. */
export const tokenRunStatusSchema = z
	.object({
		running: z.boolean(),
		runId: z.string().uuid().nullable(),
		recordId: z.number().int().positive().nullable(),
		stage: z.string(),
		detail: z.string(),
		resultState: tokenRunResultSchema.shape.state.nullable(),
		counts: tokenRunResultSchema.shape.counts.nullable(),
	})
	.strict();
export type TokenRunStatus = z.infer<typeof tokenRunStatusSchema>;
