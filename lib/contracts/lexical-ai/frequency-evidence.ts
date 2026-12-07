import { z } from 'zod/v4';
import { lexicalText } from './primitives';
const measurement = z
	.object({
		normalizedFrequency: z.number().nonnegative(),
		documentCount: z.number().int().nonnegative(),
	})
	.strict();
export const lexicalFrequencyEvidenceSchema = z
	.object({
		spanishState: z.enum(['FOUND', 'NOT_FOUND', 'UNAVAILABLE', 'NOT_CHECKED']),
		spanish: z.array(
			z
				.object({
					source: z.literal('ELELEX'),
					sourceRow: z.number().int().positive(),
					total: measurement,
				})
				.strict(),
		),
		englishProxy: z.array(
			z
				.object({
					source: z.literal('EFLLEX'),
					englishLemma: lexicalText,
					sourceRow: z.number().int().positive(),
					total: measurement,
				})
				.strict(),
		),
	})
	.strict();
export type LexicalFrequencyEvidence = z.infer<typeof lexicalFrequencyEvidenceSchema>;
