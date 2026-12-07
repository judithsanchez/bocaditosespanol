import { cognateSchema } from '../vocabulary/cognate';
import { z } from 'zod/v4';
import { lyricTimingSchema } from '../translation/lyric-timing';
import { dictionaryDecompositionSchema } from '../dictionary/decomposition';
import { wordAssociationSchema } from './word-association';
import { wordLevelSchema } from './word-level';
import { sentenceTranslationSchema } from '../translation/sentence-result';
export const learnerActivitySchema = z
	.object({
		audience: z.literal('LEARNER'),
		songId: z.string().uuid(),
		sourceKey: z.string().regex(/^[a-f0-9]{64}$/),
		translationVersion: z.string().min(1),
		timing: lyricTimingSchema.nullable(),
		sentences: z
			.array(
				z
					.object({
						sentenceId: z.string(),
						content: z.string(),
						translation: sentenceTranslationSchema.nullable(),
						words: z.array(
							z
								.object({
									surface: z.string(),
									start: z.number().int(),
									end: z.number().int(),
									entryIds: z.array(z.string().uuid()),
									associations: z.array(wordAssociationSchema),
									decompositions: z.array(dictionaryDecompositionSchema),
									level: wordLevelSchema,
								})
								.strict(),
						),
					})
					.strict(),
			)
			.max(300),
		// Accepted meanings for every linked entry, so word taps need no further requests.
		entries: z
			.array(
				z
					.object({
						id: z.string().uuid(),
						lemma: z.string(),
						partOfSpeech: z.string(),
						cognate: cognateSchema.nullable(),
						senses: z.array(z.object({ englishTranslations: z.array(z.string()).min(1) }).strict()),
					})
					.strict(),
			)
			.max(5000),
	})
	.strict();
export type LearnerActivity = z.infer<typeof learnerActivitySchema>;
export const learnerTranslationRequestSchema = z
	.object({
		songId: z.string().uuid(),
		sourceKey: z.string().regex(/^[a-f0-9]{64}$/),
		requestId: z.string().uuid(),
	})
	.strict();
