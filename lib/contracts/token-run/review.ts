import { z } from 'zod/v4';
import { tokenRunResultSchema } from './result';
import { LEVEL_BANDS } from '../song/level-band';
// Owner-assigned song band; null clears it.
export const songLevelDecisionSchema = z.object({ level: z.enum(LEVEL_BANDS).nullable() }).strict();
/** Owner accepts a NEEDS_REVIEW translation run for learners. */
export const translationAcceptanceSchema = z.object({ runId: z.string().uuid() }).strict();
/** Owner-set delay in seconds added to the song's lyric cues when published; 0 clears it. */
export const timingOffsetDecisionSchema = z
	.object({ offsetSeconds: z.number().finite().min(-60).max(60) })
	.strict();
const occurrence = z
	.object({
		occurrenceId: z.string(),
		start: z.number().int().nonnegative(),
		end: z.number().int().positive(),
		sentenceStart: z.number().int().nonnegative(),
		sentenceEnd: z.number().int().positive(),
	})
	.strict();
export const savedTokenRunSchema = z
	.object({
		result: tokenRunResultSchema,
		occurrences: z.array(occurrence),
		errors: z.array(z.string()),
	})
	.strict();
export type SavedTokenRun = z.infer<typeof savedTokenRunSchema>;
export const reviewDecisionSchema = z
	.object({
		runId: z.string().uuid(),
		form: z.string().min(1).max(200),
		action: z.enum(['FOREIGN_LANGUAGE', 'CONTEXTUAL_COMPLETION', 'PROPER_NAME']),
		targetForm: z.string().min(1).max(200).nullable(),
	})
	.strict()
	.refine(
		(v) =>
			v.action === 'PROPER_NAME' || (v.action === 'FOREIGN_LANGUAGE') === (v.targetForm === null),
		'Target required for a Spanish link, optional spelling for a name, none otherwise',
	);
export const songReviewSchema = z
	.object({
		songId: z.string().uuid(),
		recordId: z.number().int().nullable(),
		title: z.string(),
		level: z.enum(LEVEL_BANDS).nullable(),
		timingOffsetSeconds: timingOffsetDecisionSchema.shape.offsetSeconds,
		// Newest translation run of the newest lyric revision; null when none exists.
		translation: z
			.object({
				runId: z.string().uuid(),
				status: z.enum(['COMPLETE', 'NEEDS_REVIEW', 'FAILED']),
				flaggedSentences: z.number().int().min(0),
				accepted: z.boolean(),
			})
			.strict()
			.nullable(),
		runId: z.string().uuid().nullable(),
		result: tokenRunResultSchema.nullable(),
		errors: z.array(z.string()),
		occurrences: z.array(occurrence.extend({ text: z.string(), surface: z.string() })),
		decisions: z.array(
			z.object({ form: z.string(), action: z.string(), targetForm: z.string().nullable() }),
		),
	})
	.strict();
export type SongReview = z.infer<typeof songReviewSchema>;
export const reviewListSchema = z.array(
	z.object({
		songId: z.string().uuid(),
		recordId: z.number().int().nullable(),
		title: z.string(),
		runId: z.string().uuid().nullable(),
		status: z.string(),
		review: z.number().int(),
		retry: z.number().int(),
	}),
);
