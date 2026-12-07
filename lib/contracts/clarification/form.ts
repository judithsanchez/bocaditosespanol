import { clarificationDecompositionSchema } from './decomposition';
import { z } from 'zod';
import { partOfSpeechSchema } from '../grammar/part-of-speech';
export const clarificationFormSchema = z
	.object({
		form: z.string().min(1),
		occurrenceIds: z.array(z.string()),
		candidates: z.array(
			z
				.object({
					lemma: z.string().min(1),
					partOfSpeech: partOfSpeechSchema,
					englishMeanings: z.array(z.string().min(1)),
					sources: z.array(z.enum(['DICTIONARY', 'APERTIUM', 'UNIMORPH', 'KAIKKI'])),
				})
				.strict(),
		),
		decompositions: z.array(clarificationDecompositionSchema).default([]),
		minimumReady: z.boolean(),
		missing: z.array(z.enum(['PART_OF_SPEECH', 'ENGLISH_MEANING'])),
		reasons: z.array(
			z.enum([
				'MISSING_REQUIRED',
				'CONTEXT_SELECTION',
				'EVIDENCE_DISAGREEMENT',
				'MARKED_FORM',
				'UNMAPPED_ANALYSIS',
				'PROVIDER_RETRY',
				'NOT_CHECKED',
			]),
		),
		failedSources: z.array(z.string()),
	})
	.strict();
export type ClarificationForm = z.infer<typeof clarificationFormSchema>;
