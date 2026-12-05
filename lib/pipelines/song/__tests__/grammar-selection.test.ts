import { matchesCatalogueFilter } from '../../../contracts/preparation/matches-catalogue-filter';
import { aggregateGrammar, validateTopicEvaluations, type TopicEvaluation } from '../grammar';
import { selectExcerpt } from '../selection';
import { metadata, policy, source, uuid } from './fixtures';

const topic = 'INDICATIVE_PRETERITE' as const;
function evaluation(prepared = source()): TopicEvaluation {
	return {
		topicCode: topic,
		state: 'READY',
		coveredPassageIds: prepared.passages.map((p) => p.passageId),
		matches: prepared.occurrences
			.filter((o) => o.surface === 'Casa')
			.map((o) => ({
				passageId: o.passageId,
				start: o.sourceStart,
				end: o.sourceEnd,
			})),
	};
}

describe('grammar aggregates', () => {
	test('deduplicates matches and counts only retained passages; unknown topics stay pending', () => {
		const prepared = source(),
			row = evaluation(prepared);
		row.matches.push({ ...row.matches[0] });
		const aggregate = aggregateGrammar(prepared, uuid(), [row], metadata);
		expect(aggregate.fullSongWordCount).toBe(6);
		expect(aggregate.countedWordCount).toBe(4);
		expect(aggregate.topics.find((t) => t.topicCode === topic)).toMatchObject({
			state: 'READY',
			occurrenceCount: 1,
		});
		expect(aggregate.topics.filter((t) => t.state === 'PENDING')).toHaveLength(68);
		expect(
			aggregate.topics
				.filter((t) => t.state === 'PENDING')
				.every((t) => t.occurrenceCount === null),
		).toBe(true);
		expect(matchesCatalogueFilter({ topicCodes: [topic], match: 'ALL' }, aggregate)).toBe(true);
	});
	test('distinguishes a verified zero from missing analysis', () => {
		const prepared = source(),
			row = { ...evaluation(prepared), matches: [] };
		const aggregate = aggregateGrammar(prepared, uuid(), [row], metadata);
		expect(aggregate.topics.find((t) => t.topicCode === topic)).toMatchObject({
			state: 'READY',
			occurrenceCount: 0,
		});
		expect(matchesCatalogueFilter({ topicCodes: [topic], match: 'ALL' }, aggregate)).toBe(false);
	});
	test('rejects false complete coverage, foreign spans, split tokens and duplicate topic rows', () => {
		const prepared = source(),
			row = evaluation(prepared);
		for (const rows of [
			[{ ...row, coveredPassageIds: [] }],
			[row, row],
			[{ ...row, state: 'FAILED' }],
			[{ ...row, matches: [{ ...row.matches[0], passageId: uuid() }] }],
			[{ ...row, matches: [{ ...row.matches[0], end: 1 }] }],
		])
			expect(() => validateTopicEvaluations(prepared, rows)).toThrow('INVALID_ANALYSIS');
	});
});

describe('excerpt selection', () => {
	test('selects complete sentences in source order within limits', () => {
		const prepared = source();
		expect(selectExcerpt(prepared, null, policy, [])).toMatchObject({
			state: 'SELECTED',
			sentenceIds: [prepared.sentences[0].sentenceId],
		});
	});
	test('supports ANY with one known match but requires all requested topics for ALL', () => {
		const prepared = source(),
			row = evaluation(prepared);
		const focus = { topicCodes: [topic, 'PRESENT_SUBJUNCTIVE'] };
		expect(selectExcerpt(prepared, { ...focus, match: 'ANY' }, policy, [row]).state).toBe(
			'SELECTED',
		);
		expect(selectExcerpt(prepared, { ...focus, match: 'ALL' }, policy, [row])).toEqual({
			state: 'NEEDS_TOPIC_ANALYSIS',
			topicCodes: ['PRESENT_SUBJUNCTIVE'],
		});
	});
	test('does not claim no match when analysis is still missing', () => {
		expect(selectExcerpt(source(), { topicCodes: [topic], match: 'ANY' }, policy, []).state).toBe(
			'NEEDS_TOPIC_ANALYSIS',
		);
	});
	test('does not force a split or return a whole-song lesson', () => {
		expect(selectExcerpt(source(), null, { ...policy, maxWords: 1 }, [])).toEqual({
			state: 'NO_SUITABLE_EXCERPT',
		});
		expect(selectExcerpt(source('Casa azul.'), null, policy, [])).toEqual({
			state: 'NO_SUITABLE_EXCERPT',
		});
	});
});
