import { z } from 'zod/v4';
import { lexicalText, learnerEstimateSchema, commonnessEstimateSchema } from './primitives';
export const lexicalSenseProposalSchema = z
	.object({
		// Null means a proposed missing sense; otherwise supplements a supplied meaning ID.
		existingMeaningId: lexicalText.nullable(),
		englishMeanings: z.array(lexicalText).min(1).max(12),
		definitionEnglish: lexicalText,
		registers: z
			.array(
				z.enum([
					'NEUTRAL',
					'FORMAL',
					'INFORMAL',
					'COLLOQUIAL',
					'SLANG',
					'VULGAR',
					'LITERARY',
					'TECHNICAL',
					'ARCHAIC',
					'UNKNOWN',
				]),
			)
			.max(10),
		regions: z.array(lexicalText).max(10),
		usageNotes: z.array(lexicalText).max(8),
		learnerLevelEstimate: learnerEstimateSchema,
		commonnessEstimate: commonnessEstimateSchema,
		estimateRationale: lexicalText,
	})
	.strict();
export type LexicalSenseProposal = z.infer<typeof lexicalSenseProposalSchema>;
