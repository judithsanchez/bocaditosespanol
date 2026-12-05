import { DictionaryIndex } from '../DictionaryIndex';
import { planAnalysis, batchLessonWork, mergeLessonAnalysis } from '../work';
import { LessonAnalysisAccumulator } from '../LessonAnalysisAccumulator';
import { source, entry, uuid, result } from './fixtures';

function work() {
	const prepared = source(),
		dictionary = new DictionaryIndex([entry('casa', 'NOUN', 'casa')], 'v1');
	return planAnalysis(
		prepared,
		dictionary,
		uuid(),
		uuid(),
		prepared.sentences.map((s) => s.sentenceId),
	);
}

describe('analysis work and retries', () => {
	test('reuses unique local analyses and requests only remaining occurrence work', () => {
		const plan = work();
		expect(plan.input.occurrences).toHaveLength(6);
		expect(plan.contextInput.occurrences).toHaveLength(4);
		expect(plan.localInterpretations).toHaveLength(2);
		expect(plan.localInterpretations.every((i) => i.state === 'RESOLVED')).toBe(true);
		expect(plan.contextInput.sentences).toHaveLength(3);
		expect(mergeLessonAnalysis(plan, result(plan.contextInput)).interpretations).toHaveLength(6);
		expect(() => mergeLessonAnalysis(plan, result(plan.input))).toThrow('INVALID_ANALYSIS');
	});
	test('batches whole sentences without repeating lexical work in every batch', () => {
		const batches = batchLessonWork(work(), { maxSentences: 1, maxCharacters: 100 });
		expect(batches).toHaveLength(3);
		expect(batches.flatMap((b) => b.input.occurrences)).toHaveLength(6);
		expect(batches.flatMap((b) => b.contextInput.occurrences)).toHaveLength(4);
		expect(batches.every((b) => !b.lexical.length && !b.morphologyEntryIds.length)).toBe(true);
		expect(() => batchLessonWork(work(), { maxSentences: 1, maxCharacters: 1 })).toThrow(
			'INVALID_POLICY',
		);
	});
	test('keeps successful results after a bad batch and accepts subsequent batches out of order', () => {
		const plan = work(),
			batches = batchLessonWork(plan, { maxSentences: 1, maxCharacters: 100 });
		const accumulator = new LessonAnalysisAccumulator(plan.contextInput);
		accumulator.accept(batches[0].contextInput, result(batches[0].contextInput));
		expect(() =>
			accumulator.accept(batches[1].contextInput, {
				...result(batches[1].contextInput),
				sentences: [],
			}),
		).toThrow('INVALID_ANALYSIS');
		expect(accumulator.remainingInput()!.sentences.map((s) => s.sentenceId)).toEqual(
			plan.contextInput.sentences.slice(1).map((s) => s.sentenceId),
		);
		expect(() => accumulator.result()).toThrow('INVALID_ANALYSIS');
		accumulator.accept(batches[2].contextInput, result(batches[2].contextInput));
		accumulator.accept(batches[1].contextInput, result(batches[1].contextInput));
		expect(accumulator.complete).toBe(true);
		expect(accumulator.remainingInput()).toBeNull();
		expect(accumulator.result().sentences.map((s) => s.sentenceId)).toEqual(
			plan.input.sentences.map((s) => s.sentenceId),
		);
		accumulator.clear();
		expect(accumulator.remainingInput()!.sentences).toHaveLength(3);
	});
	test('rejects duplicate batches and foreign/changed request inputs without accepting partial data', () => {
		const plan = work(),
			batch = batchLessonWork(plan, { maxSentences: 1, maxCharacters: 100 })[0].contextInput;
		const accumulator = new LessonAnalysisAccumulator(plan.contextInput);
		for (const bad of [
			{ ...batch, requestId: uuid() },
			{ ...batch, songId: uuid() },
			{ ...batch, occurrences: [] },
		]) {
			expect(() => accumulator.accept(bad, result(batch))).toThrow('INVALID_INPUT');
		}
		expect(accumulator.remainingInput()!.sentences).toHaveLength(3);
		accumulator.accept(batch, result(batch));
		expect(() => accumulator.accept(batch, result(batch))).toThrow('INVALID_ANALYSIS');
	});
});
