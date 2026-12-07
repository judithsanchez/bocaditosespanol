import { dictionaryDecompositionSchema } from '../dictionary/decomposition';
import { tokenRunWordSchema } from '../token-run/result';
import { lyricTimingSchema } from '../translation/lyric-timing';
import { wordAssociationSchema } from './word-association';
import { wordLevelSchema } from './word-level';
import { z } from 'zod/v4';
import { sentenceTranslationSchema } from '../translation/sentence-result';
export const adminActivityQuerySchema = z
	.object({
		limit: z.coerce.number().int().min(1).max(25).default(10),
		offset: z.coerce.number().int().min(0).max(100000).default(0),
		sourceRevisionId: z.string().uuid().optional(),
		runId: z.string().uuid().optional(),
	})
	.strict();
export const adminActivityWordSchema = z
	.object({
		recordedToken: tokenRunWordSchema.nullable(),
		decompositions: z.array(dictionaryDecompositionSchema),
		surface: z.string(),
		start: z.number().int(),
		end: z.number().int(),
		lookupForm: z.string(),
		entryIds: z.array(z.string().uuid()),
		associations: z.array(wordAssociationSchema),
		level: wordLevelSchema,
	})
	.strict();
export const adminActivitySentenceSchema = z
	.object({
		sentenceId: z.string(),
		content: z.string(),
		sourceStart: z.number().int(),
		sourceEnd: z.number().int(),
		translation: sentenceTranslationSchema.nullable(),
		words: z.array(adminActivityWordSchema),
	})
	.strict();
export const adminActivitySchema = z
	.object({
		audience: z.literal('ADMIN'),
		timing: lyricTimingSchema.nullable(),
		songId: z.string().uuid(),
		sourceRevisionId: z.string().uuid(),
		runId: z.string().uuid().nullable(),
		translationStatus: z.enum(['COMPLETE', 'NEEDS_REVIEW', 'FAILED', 'NOT_RUN']),
		totalSentences: z.number().int(),
		offset: z.number().int(),
		nextOffset: z.number().int().nullable(),
		sentences: z.array(adminActivitySentenceSchema),
	})
	.strict();
export type AdminActivityQuery = z.infer<typeof adminActivityQuerySchema>;
export type AdminActivity = z.infer<typeof adminActivitySchema>;
