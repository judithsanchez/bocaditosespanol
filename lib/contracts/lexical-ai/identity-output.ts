import { z } from 'zod/v4';
import { lexicalText, lexicalPosSchema, nameKindSchema } from './primitives';
export const identityProposalSchema = z
	.object({
		candidateId: lexicalText,
		standardForm: lexicalText,
		lemma: lexicalText,
		partOfSpeech: lexicalPosSchema,
		kind: z.enum(['LEXICAL', 'PROPER_NAME']),
		nameKind: nameKindSchema.nullable(),
		relation: z.enum(['SAME_FORM', 'COLLOQUIAL_SPELLING', 'POSSIBLE_TYPO']),
		explanation: lexicalText,
	})
	.strict();
export const identityRecoveryOutputSchema = z
	.object({
		items: z
			.array(
				z
					.object({
						itemId: lexicalText,
						outcome: z.enum(['PROPOSED', 'NON_LEXICAL', 'UNRESOLVED']),
						candidates: z.array(identityProposalSchema).max(4),
						occurrences: z
							.array(
								z
									.object({
										occurrenceId: lexicalText,
										outcome: z.enum(['MATCHED', 'NON_LEXICAL', 'UNRESOLVED']),
										candidateIds: z.array(lexicalText).max(4),
										explanation: lexicalText,
									})
									.strict(),
							)
							.min(1)
							.max(256),
						explanation: lexicalText,
					})
					.strict(),
			)
			.max(40),
	})
	.strict();
export type IdentityProposal = z.infer<typeof identityProposalSchema>;
export type IdentityRecoveryOutput = z.infer<typeof identityRecoveryOutputSchema>;
