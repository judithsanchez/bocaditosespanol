import { z } from 'zod/v4';
import { lexicalText } from './primitives';
/** Transient original sentence and UTF-16 token spans. Never dictionary persistence. */
export const identityContextSchema = z
	.object({
		sentenceId: lexicalText,
		text: z.string().min(1).max(8000),
		occurrences: z
			.array(
				z
					.object({
						occurrenceId: lexicalText,
						surface: lexicalText,
						start: z.number().int().nonnegative(),
						end: z.number().int().positive(),
					})
					.strict(),
			)
			.min(1)
			.max(256),
	})
	.strict();
export type IdentityContext = z.infer<typeof identityContextSchema>;
