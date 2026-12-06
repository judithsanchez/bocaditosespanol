import { z } from 'zod';
export const apiErrorSchema = z
	.object({
		error: z
			.object({
				code: z.enum([
					'BAD_REQUEST',
					'NOT_FOUND',
					'METHOD_NOT_ALLOWED',
					'FORBIDDEN',
					'NOT_READY',
					'DATABASE_UNAVAILABLE',
					'SOURCE_UNAVAILABLE',
					'INTERNAL_ERROR',
					'TOO_MANY_REQUESTS',
				]),
				message: z.string(),
				requestId: z.string().uuid(),
				issues: z.array(z.object({ path: z.string(), message: z.string() }).strict()).optional(),
			})
			.strict(),
	})
	.strict();
export type ApiError = z.infer<typeof apiErrorSchema>;
