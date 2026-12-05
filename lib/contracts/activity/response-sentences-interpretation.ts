import { z } from 'zod';
export const activityResponseSentencesInterpretationSchema = z.enum(['SUPPORTED', 'AMBIGUOUS']);
export type ActivityResponseSentencesInterpretation = z.infer<
	typeof activityResponseSentencesInterpretationSchema
>;
