import { identityContextSchema } from './identity-context';
import { z } from 'zod/v4';
import { lexicalText } from './primitives';
export const identityRecoveryInputSchema = z
	.object({
		version: z.literal('identity-recovery-v2'),
		language: z.literal('es'),
		items: z
			.array(
				z
					.object({
						itemId: lexicalText,
						writtenForm: lexicalText,
						contexts: z.array(identityContextSchema).min(1).max(80),
						reasons: z
							.array(z.enum(['NO_LEXICAL_IDENTITY', 'MARKED_SPELLING', 'UNMAPPED_IDENTITY']))
							.min(1),
						sourceStatus: z.enum(['CHECKED', 'MARKED_FORM_SKIPPED']),
					})
					.strict(),
			)
			.max(40),
	})
	.strict();
export type IdentityRecoveryInput = z.infer<typeof identityRecoveryInputSchema>;
