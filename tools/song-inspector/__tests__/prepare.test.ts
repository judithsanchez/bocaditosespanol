import {inspectSong} from '../prepare';

const record = {id: 1, instrumental: false, plainLyrics: 'Casa azul.\n\nOtra casa.', syncedLyrics: null};

describe('temporary inspector preparation', () => {
	it('exposes complete preparation while keeping missing analysis explicit', async () => {
		const result = await inspectSong(record);
		expect(result.source.occurrences.map(o => o.surface)).toEqual(['Casa', 'azul', 'Otra', 'casa']);
		expect(result.catalogue.work.unresolvedForms.length).toBe(3);
		if (result.completion.result.state !== 'PREPARED') throw new Error('Expected prepared catalogue');
		expect(result.completion.result.grammar.topics).toHaveLength(69);
		expect(result.completion.result.grammar.topics.every(t => t.state === 'PENDING')).toBe(true);
		expect(result.dictionaryEntries).toEqual([]);
		expect(result.lesson.state).toBe('NEEDS_LESSON_ANALYSIS');
		expect(result.aiCalls).toBe(0);
		expect(result.persisted).toBe(false);
		expect(result.record).toEqual(record);
	});
	it('applies only whole-word annotations and exposes the changed work plan', async () => {
		const result = await inspectSong(record, {annotations: [{start: 0, end: 4, reason: 'FOREIGN_LANGUAGE'}]});
		expect(result.catalogue.work.displayOnlyOccurrenceIds).toHaveLength(1);
		expect(result.source.text).toBe(record.plainLyrics);
		await expect(inspectSong(record, {annotations: [{start: 1, end: 4, reason: 'VOCALIZATION'}]})).rejects.toThrow();
	});
	it('reports missing topic analysis instead of inventing a matching excerpt', async () => {
		const result = await inspectSong(record, {focus: {topicCodes: ['PRESENT_SUBJUNCTIVE'], match: 'ANY'}});
		expect(result.lesson.state).toBe('NEEDS_TOPIC_ANALYSIS');
		await expect(inspectSong(record, {maxWords: 0})).rejects.toThrow();
	});
});
