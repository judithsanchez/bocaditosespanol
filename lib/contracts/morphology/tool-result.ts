import { count } from '../shared/count';
import { nonempty } from './nonempty';
import { toolAnalysisSchema } from './tool-analysis';
import { toolResultStateSchema } from './tool-result-state';
import { toolResultToolSchema } from './tool-result-tool';
import { z } from 'zod';
export const toolResultSchema = z
	.object({
		tool: toolResultToolSchema,
		version: nonempty,
		retrievedAt: z.string().datetime(),
		state: toolResultStateSchema,
		analyses: z.array(toolAnalysisSchema),
		unmappedAnalyses: z.array(nonempty),
		reason: nonempty.optional(),
		ignoredDatasetRows: count.optional(),
	})
	.strict()
	.superRefine((v, ctx) => {
		if ((v.state === 'ANALYZED') !== v.analyses.length > 0)
			ctx.addIssue({ code: 'custom', message: 'Analysis state mismatch' });
		if (v.state === 'UNSUPPORTED' && !v.unmappedAnalyses.length)
			ctx.addIssue({ code: 'custom', message: 'Unsupported result needs native evidence' });
		if (['UNKNOWN', 'FAILED'].includes(v.state) && v.unmappedAnalyses.length)
			ctx.addIssue({ code: 'custom', message: 'Unexpected native readings' });
	});
export type ToolResult = z.infer<typeof toolResultSchema>;
