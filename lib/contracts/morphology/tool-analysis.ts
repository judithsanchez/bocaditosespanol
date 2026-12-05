import { morphComponentSchema } from './morph-component';
import { nonempty } from './nonempty';
import { z } from 'zod';
export const toolAnalysisSchema = z
	.object({ components: z.array(morphComponentSchema).min(1), native: nonempty })
	.strict();
export type ToolAnalysis = z.infer<typeof toolAnalysisSchema>;
