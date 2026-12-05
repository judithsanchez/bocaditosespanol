import { z } from 'zod';
import { clarificationFormSchema } from './form';
export const clarificationReportSchema = z
	.object({
		version: z.literal('clarification-v1'),
		coverage: z.literal('PARTIAL_SOURCE_EVIDENCE'),
		forms: z.array(clarificationFormSchema),
		counts: z
			.object({
				eligibleForms: z.number().int().nonnegative(),
				eligibleOccurrences: z.number().int().nonnegative(),
				excludedOccurrences: z.number().int().nonnegative(),
				minimumReadyForms: z.number().int().nonnegative(),
				missingRequiredForms: z.number().int().nonnegative(),
				contextualOccurrences: z.number().int().nonnegative(),
				reviewForms: z.number().int().nonnegative(),
				retryForms: z.number().int().nonnegative(),
				uncheckedForms: z.number().int().nonnegative(),
			})
			.strict(),
	})
	.strict();
export type ClarificationReport = z.infer<typeof clarificationReportSchema>;
