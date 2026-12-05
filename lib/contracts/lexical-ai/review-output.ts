import { z } from 'zod/v4';
import { lexicalText, learnerEstimateSchema, commonnessEstimateSchema } from './primitives';
import { lexicalTargetSchema } from './lexical-target';
import { lexicalSenseProposalSchema } from './sense-proposal';
export const lexicalReviewOutputSchema = z
	.object({
		items: z
			.array(
				z
					.object({
						targetId: lexicalText,
						outcome: z.enum(['PROPOSALS', 'NO_ADDITIONS', 'UNRESOLVED']),
						senses: z.array(lexicalSenseProposalSchema).max(12),
						estimates: z
							.object({
								learnerLevel: learnerEstimateSchema,
								commonness: commonnessEstimateSchema,
								rationale: lexicalText,
							})
							.strict()
							.nullable(),
						flags: z
							.array(
								z
									.object({
										code: z.enum([
											'IDENTITY_UNCERTAIN',
											'SOURCE_CONFLICT',
											'INSUFFICIENT_EVIDENCE',
											'POSSIBLY_REDUNDANT',
										]),
										explanation: lexicalText,
									})
									.strict(),
							)
							.max(8),
						additionalLookupTargets: z.array(lexicalTargetSchema).max(4),
					})
					.strict(),
			)
			.max(20),
	})
	.strict();
export type LexicalReviewOutput = z.infer<typeof lexicalReviewOutputSchema>;
