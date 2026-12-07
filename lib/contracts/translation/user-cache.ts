import { z } from 'zod/v4';
import { userTranslationResultSchema } from './user-result';

/** TTL is supplied by future policy; no default or indefinite expiry is assumed. */
export const userTranslationCacheSchema = z
	.object({
		cacheVersion: z.literal(2),
		cachedAt: z.string().datetime(),
		expiresAt: z.string().datetime(),
		result: userTranslationResultSchema,
	})
	.strict()
	.superRefine((cache, ctx) => {
		if (Date.parse(cache.expiresAt) <= Date.parse(cache.cachedAt)) {
			ctx.addIssue({
				code: 'custom',
				path: ['expiresAt'],
				message: 'Expiry must follow cache creation',
			});
		}
	});
export type UserTranslationCache = z.infer<typeof userTranslationCacheSchema>;
