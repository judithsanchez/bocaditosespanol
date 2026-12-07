import { z } from 'zod/v4';

/** Immutable source revision. Sentence spans reference the exact original lyrics. */
export const adminLyricRevisionSchema = z
	.object({
		audience: z.literal('ADMIN'),
		revisionId: z.string().uuid(),
		songId: z.string().uuid(),
		createdAt: z.string().datetime(),
		lyrics: z.string().min(1),
		sentences: z
			.array(
				z
					.object({
						sentenceId: z.string().min(1),
						start: z.number().int().nonnegative(),
						end: z.number().int().positive(),
					})
					.strict(),
			)
			.min(1),
	})
	.strict()
	.superRefine((value, ctx) => {
		const ids = new Set<string>();
		let previousEnd = 0;
		value.sentences.forEach((sentence, index) => {
			if (
				ids.has(sentence.sentenceId) ||
				sentence.start < previousEnd ||
				sentence.end <= sentence.start ||
				sentence.end > value.lyrics.length
			) {
				ctx.addIssue({
					code: 'custom',
					path: ['sentences', index],
					message: 'Unique sentence IDs and ordered, non-overlapping source spans required',
				});
			}
			ids.add(sentence.sentenceId);
			previousEnd = sentence.end;
		});
	});
export type AdminLyricRevision = z.infer<typeof adminLyricRevisionSchema>;
