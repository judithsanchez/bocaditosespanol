import { z } from 'zod';
import { toolResultToolSchema } from './tool-result-tool';
import { nonempty } from './nonempty';
export const morphologyTagIssueSchema = z
	.object({
		tool: toolResultToolSchema,
		tag: nonempty,
		reason: z.enum(['UNRECOGNIZED_TAG', 'UNMAPPED_FEATURE', 'CONFLICTING_FEATURES']),
		readings: z.number().int().positive(),
	})
	.strict();
export type MorphologyTagIssue = z.infer<typeof morphologyTagIssueSchema>;
