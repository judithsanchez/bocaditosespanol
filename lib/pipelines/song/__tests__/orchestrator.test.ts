import { SongOrchestrator } from '../SongOrchestrator';
import { DictionaryIndex } from '../DictionaryIndex';
import { sourceInput, source, entry, policy, metadata, result, uuid } from './fixtures';

const request = () => ({ requestId: uuid(), songId: uuid(), focus: null });
describe('SongOrchestrator without providers or storage', () => {
	test('reuses source IDs in memory while isolating caller mutation', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'v1'), 'v1');
		const input = sourceInput(),
			first = await coordinator.prepareSource(input),
			second = await coordinator.prepareSource(input);
		expect(second).toEqual(first);
		second.text = 'changed';
		second.occurrences.length = 0;
		expect(await coordinator.prepareSource(input)).toEqual(first);
	});
	test('prepares explicit pending catalogue statuses without claiming recognized topics', () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'v1'), 'v1');
		const plan = coordinator.planCatalogue({ requestId: uuid(), songId: uuid() }, source());
		const completed = coordinator.completeCatalogue(plan, [], { analyzedAt: metadata.analyzedAt });
		expect(completed.remainingTopicCodes).toHaveLength(69);
		expect(completed.result.state).toBe('PREPARED');
	});
	test('makes words independently available from dictionary minima and reuses validated lessons only', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([entry('casa')], 'v1'), 'v1');
		const prepared = await coordinator.prepareSource(sourceInput()),
			req = request();
		const plan = coordinator.planLesson(req, prepared, policy);
		if (plan.state !== 'NEEDS_LESSON_ANALYSIS') throw new Error('Expected pending lesson');
		plan.request.songId = uuid(); // Saved authoritative request is unaffected.
		const completed = await coordinator.completeLesson(plan, result(plan.work.contextInput));
		if (completed.state !== 'READY') throw new Error('Expected ready lesson');
		expect(completed.activity.songId).toBe(req.songId);
		expect(completed.activity.words.map((w) => w.available)).toEqual([true, false]);
		const next = coordinator.planLesson({ ...req, requestId: uuid() }, prepared, policy);
		expect(next.state).toBe('READY');
		if (next.state !== 'READY') throw new Error('Expected reused lesson');
		expect(next.requestId).not.toBe(req.requestId);
		expect(coordinator.planLesson(req, prepared, policy, [], { fresh: true }).state).toBe(
			'NEEDS_LESSON_ANALYSIS',
		);
	});
	test('excludes a reviewed foreign homograph from the final clickable words', async () => {
		const coordinator = new SongOrchestrator(
			new DictionaryIndex([entry('One'), entry('casa')], 'v1'),
			'v1',
		);
		const input = {
			...sourceInput('One. Casa.'),
			displayOnlySpans: [{ start: 0, end: 3, reason: 'FOREIGN_LANGUAGE' as const }],
		};
		const prepared = await coordinator.prepareSource(input),
			plan = coordinator.planLesson(request(), prepared, policy);
		if (plan.state !== 'NEEDS_LESSON_ANALYSIS') throw new Error('Expected pending lesson');
		expect(plan.work.contextInput.occurrences).toEqual([]);
		expect(plan.work.input.sentences[0].content).toContain('One');
		expect(plan.work.displayOnlyOccurrenceIds).toHaveLength(1);
		const completed = await coordinator.completeLesson(plan, result(plan.work.contextInput));
		if (completed.state !== 'READY') throw new Error('Expected ready lesson');
		expect(completed.activity.words).toEqual([
			expect.objectContaining({ surface: 'One', available: false }),
		]);
		const unmarked = await coordinator.prepareSource({ ...input, displayOnlySpans: [] });
		expect(unmarked.sentences[0].sentenceId).not.toBe(prepared.sentences[0].sentenceId);
	});
	test('a known spelling without English meanings is still unavailable', async () => {
		const casa = entry('casa');
		casa.senses = [];
		const coordinator = new SongOrchestrator(new DictionaryIndex([casa], 'v1'), 'v1');
		const plan = coordinator.planLesson(request(), source(), policy);
		if (plan.state !== 'NEEDS_LESSON_ANALYSIS') throw new Error('Expected pending lesson');
		const completed = await coordinator.completeLesson(plan, result(plan.work.contextInput));
		if (completed.state !== 'READY') throw new Error('Expected ready lesson');
		expect(completed.activity.words.every((w) => !w.available)).toBe(true);
	});
	test('failed results never become ready and cleared/forged plan handles are rejected', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'v1'), 'v1'),
			prepared = source(),
			req = request();
		const plan = coordinator.planLesson(req, prepared, policy);
		if (plan.state !== 'NEEDS_LESSON_ANALYSIS') throw new Error('Expected pending lesson');
		await expect(
			coordinator.completeLesson(plan, { ...result(plan.work.contextInput), sentences: [] }),
		).rejects.toThrow('INVALID_ANALYSIS');
		expect(coordinator.planLesson(req, prepared, policy).state).toBe('NEEDS_LESSON_ANALYSIS');
		await expect(
			coordinator.completeLesson({ ...plan }, result(plan.work.contextInput)),
		).rejects.toThrow('INVALID_INPUT');
		coordinator.clear();
		await expect(coordinator.completeLesson(plan, result(plan.work.contextInput))).rejects.toThrow(
			'INVALID_INPUT',
		);
	});
	test('stops pre-cancelled preparation and clears catalogue handles', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'v1'), 'v1');
		const abort = new AbortController();
		abort.abort();
		await expect(
			coordinator.prepareSource(sourceInput(), { signal: abort.signal }),
		).rejects.toThrow('CANCELLED');
		const plan = coordinator.planCatalogue({ requestId: uuid(), songId: uuid() }, source());
		coordinator.clear();
		expect(() =>
			coordinator.completeCatalogue(plan, [], { analyzedAt: metadata.analyzedAt }),
		).toThrow('INVALID_INPUT');
	});
});
