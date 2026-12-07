import { z } from 'zod';
import { partOfSpeechSchema } from '../grammar/part-of-speech';

export const cognateValueSchema = z.enum(['COGNATE', 'FALSE_FRIEND', 'NONE']);
export type CognateValue = z.infer<typeof cognateValueSchema>;

/** Unchecked words the filler could not decide; computed on request, never stored. */
export const cognateReviewSchema = z
	.object({
		items: z.array(
			z
				.object({
					entryId: z.string().uuid(),
					lemma: z.string().min(1),
					partOfSpeech: partOfSpeechSchema,
					kind: z.enum(['FALSE_FRIEND', 'MAYBE']),
					english: z.string().min(1),
					translations: z.array(z.string()),
				})
				.strict(),
		),
	})
	.strict();
export type CognateReview = z.infer<typeof cognateReviewSchema>;

export const cognateDecisionSchema = z
	.object({ entryId: z.string().uuid(), cognate: cognateValueSchema })
	.strict();
export type CognateDecision = z.infer<typeof cognateDecisionSchema>;
