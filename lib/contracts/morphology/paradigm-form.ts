import { nonempty } from './nonempty';
import { toolAnalysisSchema } from './tool-analysis';
import { z } from 'zod';
export const paradigmFormSchema = z
	.object({
		form: nonempty,
		analyses: z.array(toolAnalysisSchema),
		unmappedAnalyses: z.array(nonempty),
	})
	.strict()
	.refine((v) => v.analyses.length + v.unmappedAnalyses.length > 0, 'Form has no evidence');
export type ParadigmForm = z.infer<typeof paradigmFormSchema>;
