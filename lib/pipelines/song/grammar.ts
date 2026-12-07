import { z } from 'zod';
import { grammarAggregateSchema } from '../../contracts/song/grammar-aggregate';
import { GRAMMAR_AGGREGATE_VERSION } from '../../contracts/song/grammar-aggregate-version';
import { GRAMMAR_TOPIC_CODES } from '../../contracts/topics/grammar-topic-codes';
import { GRAMMAR_TOPIC_SET_VERSION } from '../../contracts/topics/grammar-topic-set-version';
import { parse, requireCondition } from './errors';
import type { PreparedSource } from './source';

import { topicEvaluationSchema, type TopicEvaluation } from '../../contracts/song/topic-evaluation';
export { topicEvaluationSchema, type TopicEvaluation } from '../../contracts/song/topic-evaluation';

/** Structural coverage is verified here; linguistic truth belongs to the recognizer. */
export function validateTopicEvaluations(
	source: PreparedSource,
	input: unknown,
): TopicEvaluation[] {
	const rows = parse(z.array(topicEvaluationSchema), input, 'INVALID_ANALYSIS');
	requireCondition(new Set(rows.map((r) => r.topicCode)).size === rows.length, 'INVALID_ANALYSIS');
	const passages = new Map(source.passages.map((p) => [p.passageId, p]));
	for (const row of rows) {
		const covered = new Set(row.coveredPassageIds);
		requireCondition(
			covered.size === row.coveredPassageIds.length && [...covered].every((id) => passages.has(id)),
			'INVALID_ANALYSIS',
		);
		if (row.state === 'READY') requireCondition(covered.size === passages.size, 'INVALID_ANALYSIS');
		else requireCondition(!row.matches.length, 'INVALID_ANALYSIS');
		for (const match of row.matches) {
			const passage = passages.get(match.passageId);
			requireCondition(
				passage &&
					covered.has(match.passageId) &&
					match.start >= passage.start &&
					match.end <= passage.end &&
					match.start < match.end &&
					source.occurrences.some((o) => o.sourceStart >= match.start && o.sourceEnd <= match.end),
				'INVALID_ANALYSIS',
			);
			requireCondition(
				!source.occurrences.some(
					(o) =>
						o.sourceStart < match.end &&
						o.sourceEnd > match.start &&
						(o.sourceStart < match.start || o.sourceEnd > match.end),
				),
				'INVALID_ANALYSIS',
			);
		}
	}
	return rows;
}

export function aggregateGrammar(
	source: PreparedSource,
	songId: string,
	input: unknown,
	metadata: { analyzerVersion: string; analyzedAt: string },
) {
	const rows = validateTopicEvaluations(source, input);
	const topics = new Map(rows.map((r) => [r.topicCode, r]));
	const retained = new Set(source.passages.filter((p) => p.retained).map((p) => p.passageId));
	return parse(
		grammarAggregateSchema,
		{
			songId,
			schemaVersion: GRAMMAR_AGGREGATE_VERSION,
			countingPolicy: 'UNIQUE_PASSAGES',
			fullSongWordCount: source.fullSongWordCount,
			countedWordCount: source.countedWordCount,
			analyzerVersion: metadata.analyzerVersion,
			segmentationVersion: source.segmentationVersion,
			topicSetVersion: GRAMMAR_TOPIC_SET_VERSION,
			analyzedAt: metadata.analyzedAt,
			topics: GRAMMAR_TOPIC_CODES.map((topicCode) => {
				const row = topics.get(topicCode);
				return {
					topicCode,
					state: row?.state ?? 'PENDING',
					occurrenceCount:
						row?.state === 'READY'
							? new Set(
									row.matches
										.filter((m) => retained.has(m.passageId))
										.map((m) => JSON.stringify([m.passageId, m.start, m.end])),
								).size
							: null,
				};
			}),
		},
		'INVALID_ANALYSIS',
	);
}
