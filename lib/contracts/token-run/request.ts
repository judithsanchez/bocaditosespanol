import { z } from 'zod/v4';
export const tokenRunRequestSchema = z.union([
	z
		.object({
			recordId: z.number().int().positive(),
			youtubeVideoId: z
				.string()
				.regex(/^[A-Za-z0-9_-]{11}$/)
				.optional(),
		})
		.strict(),
	z.object({ lyrics: z.string().min(1).max(100000) }).strict(),
]);
export type TokenRunRequest = z.infer<typeof tokenRunRequestSchema>;
