import { lexicalFrequencyEvidenceSchema } from './frequency-evidence';
import { z } from 'zod/v4';
import { lexicalText } from './primitives';
import { lexicalTargetSchema } from './lexical-target';
export const lexicalReviewItemSchema = z
	.object({
		target: lexicalTargetSchema,
		status: z.enum(['NEW', 'INCOMPLETE']),
		existingMeanings: z
			.array(
				z
					.object({
						meaningId: lexicalText,
						englishMeanings: z.array(lexicalText).max(12),
						registers: z.array(lexicalText).max(12),
						sourceLabels: z.array(lexicalText).max(40),
						regions: z.array(lexicalText).max(12),
						provenance: z.enum(['ACCEPTED_DICTIONARY', 'SOURCE_EVIDENCE']),
					})
					.strict(),
			)
			.max(80),
		knownVariants: z.array(lexicalText).max(20),
		frequencyEvidence: lexicalFrequencyEvidenceSchema.default({
			spanishState: 'NOT_CHECKED',
			spanish: [],
			englishProxy: [],
		}),
		evidenceStatus: z.enum(['AVAILABLE', 'NOT_FOUND', 'PARTIAL', 'UNAVAILABLE']),
	})
	.strict();
export const lexicalReviewInputSchema = z
	.object({
		version: z.literal('lexical-review-v2'),
		purpose: z.enum(['FILL_REQUIRED_GAPS', 'BROAD_REVIEW']).default('BROAD_REVIEW'),
		language: z.literal('es'),
		items: z.array(lexicalReviewItemSchema).max(20),
	})
	.strict();
export type LexicalReviewItem = z.infer<typeof lexicalReviewItemSchema>;
export type LexicalReviewInput = z.infer<typeof lexicalReviewInputSchema>;
