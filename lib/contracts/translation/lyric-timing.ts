import { z } from 'zod/v4';
export const lyricTimingSchema = z
	.object({
		provider: z.literal('LRCLIB'),
		cues: z
			.array(
				z
					.object({
						startSeconds: z.number().finite().nonnegative(),
						sentenceId: z.string().nullable(),
					})
					.strict(),
			)
			.max(10000),
	})
	.strict()
	.superRefine((v, ctx) => {
		if (v.cues.some((c, i) => i > 0 && c.startSeconds < v.cues[i - 1].startSeconds))
			ctx.addIssue({ code: 'custom', message: 'Ordered cues required' });
	});
export type LyricTiming = z.infer<typeof lyricTimingSchema>;
