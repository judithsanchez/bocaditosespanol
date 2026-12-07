import { id } from '../shared/id';
import { text } from '../shared/text';
import { ACTIVITY_CONTRACT_VERSION } from './activity-contract-version';
import { activityResponseSentencesInterpretationSchema } from './response-sentences-interpretation';
import { sentenceSchema } from './sentence';
import { sentenceResultSchema } from './sentence-result';
import { activityWordSchema } from './word';
import { z } from 'zod';
export const activityResponseSchema = z
	.object({
		schemaVersion: z.literal(ACTIVITY_CONTRACT_VERSION),
		songId: id.nullable(),
		sentences: z
			.array(
				sentenceSchema
					.extend({
						literalEnglish: text,
						naturalEnglish: text,
						interpretation: activityResponseSentencesInterpretationSchema,
						learningInsight: sentenceResultSchema.shape.learningInsight,
					})
					.strict(),
			)
			.min(1),
		words: z.array(activityWordSchema),
	})
	.strict()
	.superRefine((v, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		const sentences = new Map(v.sentences.map((s) => [s.sentenceId, s.content]));
		if (sentences.size !== v.sentences.length) invalid('Duplicate response sentences');
		if (new Set(v.words.map((w) => w.occurrenceId)).size !== v.words.length)
			invalid('Duplicate response words');
		for (const word of v.words) {
			const sentence = sentences.get(word.sentenceId);
			if (
				sentence === undefined ||
				word.end <= word.start ||
				word.end > sentence.length ||
				sentence.slice(word.start, word.end) !== word.surface
			)
				invalid('Response word span mismatch');
			if (
				word.available &&
				new Set(word.entries.map((e) => e.entryId)).size !== word.entries.length
			) {
				invalid('Duplicate word dictionary entries');
			}
		}
	});
export type ActivityResponse = z.infer<typeof activityResponseSchema>;
