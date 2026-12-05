import { z } from 'zod/v4';

export const translationRunMetadataSchema = z
	.object({
		runId: z.string().uuid(),
		provider: z.string().min(1),
		tool: z.string().min(1),
		model: z.string().min(1),
		effort: z.string().min(1).nullable(),
		promptVersion: z.string().min(1),
		schemaVersion: z.literal('translation-v1'),
		createdAt: z.string().datetime(),
		durationMs: z.number().int().nonnegative(),
		usage: z
			.object({
				inputTokens: z.number().int().nonnegative(),
				outputTokens: z.number().int().nonnegative(),
			})
			.strict()
			.nullable(),
		estimatedUsd: z.number().finite().nonnegative().nullable(),
	})
	.strict();
export type TranslationRunMetadata = z.infer<typeof translationRunMetadataSchema>;
