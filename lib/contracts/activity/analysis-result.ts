import { id } from '../shared/id';
import { lexicalProposalSchema } from './lexical-proposal';
import { occurrenceInterpretationSchema } from './occurrence-interpretation';
import { sentenceResultSchema } from './sentence-result';
import { z } from 'zod';
export const activityAnalysisResultSchema = z
	.object({
		requestId: id,
		sentences: z.array(sentenceResultSchema),
		interpretations: z.array(occurrenceInterpretationSchema),
		proposals: z.array(lexicalProposalSchema),
	})
	.strict();
export type ActivityAnalysisResult = z.infer<typeof activityAnalysisResultSchema>;
