import { count } from '../shared/count';
import { id } from '../shared/id';
import { version } from '../shared/version';
import { GRAMMAR_TOPIC_CODES } from '../topics/grammar-topic-codes';
import { GRAMMAR_TOPIC_SET_VERSION } from '../topics/grammar-topic-set-version';
import { countingPolicySchema } from './counting-policy';
import { GRAMMAR_AGGREGATE_VERSION } from './grammar-aggregate-version';
import { grammarTopicResultSchema } from './grammar-topic-result';
import { z } from 'zod';
// Internal source-free snapshot, prepared for catalogue discovery, not an AI payload.
// No profile until source/segmentation has supplied a valid shared denominator.
export const grammarAggregateSchema = z
	.object({
		songId: id,
		schemaVersion: z.literal(GRAMMAR_AGGREGATE_VERSION),
		countingPolicy: countingPolicySchema,
		fullSongWordCount: count,
		countedWordCount: count,
		analyzerVersion: version,
		segmentationVersion: version,
		topicSetVersion: z.literal(GRAMMAR_TOPIC_SET_VERSION),
		analyzedAt: z.string().datetime(),
		topics: z.array(grammarTopicResultSchema),
	})
	.strict()
	.superRefine((value, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		if (value.countedWordCount > value.fullSongWordCount)
			invalid('Counted words exceed full-song words');
		if (value.fullSongWordCount > 0 && value.countedWordCount === 0)
			invalid('Nonempty source requires retained words');
		if (new Set(value.topics.map((row) => row.topicCode)).size !== value.topics.length)
			invalid('Duplicate topics');
		// Coverage is explicit even when only some topics are ready. Missing is never zero.
		if (value.topics.length !== GRAMMAR_TOPIC_CODES.length)
			invalid('Every configured topic needs a status');
		if (
			value.topics.some(
				(row) => row.occurrenceCount !== null && row.occurrenceCount > value.countedWordCount,
			)
		) {
			invalid('Topic count exceeds retained words');
		}
	});
export type GrammarAggregate = z.infer<typeof grammarAggregateSchema>;
