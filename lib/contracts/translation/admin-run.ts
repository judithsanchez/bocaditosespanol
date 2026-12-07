import { z } from 'zod/v4';
import { translationRunMetadataSchema } from './run-metadata';
import { translationOutputSchema } from './output';

/** Append-only admin record. Only the owner-chosen run (COMPLETE, or accepted NEEDS_REVIEW)
 * is published to learners, by lib/learner/publish.ts; history is never served. */
export const adminTranslationRunSchema = z
	.object({
		audience: z.literal('ADMIN'),
		// HEADLESS_SUBSCRIPTION: historical Codex runs; API: Claude Messages API.
		execution: z.enum(['HEADLESS_SUBSCRIPTION', 'API']),
		sourceRevisionId: z.string().uuid(),
		requestedSentenceIds: z.array(z.string().min(1)).min(1),
		targetLanguage: z.literal('en'),
		metadata: translationRunMetadataSchema,
		result: z.discriminatedUnion('status', [
			z.object({ status: z.literal('COMPLETE'), output: translationOutputSchema }).strict(),
			z.object({ status: z.literal('NEEDS_REVIEW'), output: translationOutputSchema }).strict(),
			z
				.object({
					status: z.literal('FAILED'),
					failureCode: z.enum(['PROVIDER_UNAVAILABLE', 'REFUSED', 'INVALID_OUTPUT', 'CANCELLED']),
				})
				.strict(),
		]),
	})
	.strict()
	.superRefine((run, ctx) => {
		if (new Set(run.requestedSentenceIds).size !== run.requestedSentenceIds.length) {
			ctx.addIssue({
				code: 'custom',
				path: ['requestedSentenceIds'],
				message: 'Duplicate requested sentence ID',
			});
		}
		if (run.result.status === 'FAILED') return;
		const rows = run.result.output.sentences;
		if (
			rows.length !== run.requestedSentenceIds.length ||
			rows.some((row, i) => row.sentenceId !== run.requestedSentenceIds[i])
		) {
			ctx.addIssue({
				code: 'custom',
				path: ['result', 'output'],
				message: 'Output must match requested sentence IDs and order',
			});
		}
		if (
			run.result.status === 'COMPLETE' &&
			rows.some(
				(row) =>
					!row.contextualTranslation?.trim() ||
					!row.literalTranslation?.trim() ||
					row.reviewFlags.length,
			)
		) {
			ctx.addIssue({
				code: 'custom',
				path: ['result'],
				message: 'Incomplete or flagged output requires review',
			});
		}
	});
export type AdminTranslationRun = z.infer<typeof adminTranslationRunSchema>;
