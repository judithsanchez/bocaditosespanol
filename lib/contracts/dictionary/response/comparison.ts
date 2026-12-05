import { assessmentSchema } from '../../shared/assessment';
import { text } from '../../shared/text';
import { z } from 'zod';
export const publicSenseComparisonsSchema = z
	.object({ englishWord: text, cognate: assessmentSchema, falseFriend: assessmentSchema })
	.strict();
export type PublicSenseComparisons = z.infer<typeof publicSenseComparisonsSchema>;
