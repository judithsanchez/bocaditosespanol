import { inspectSong } from '../prepare';

const record = {
	id: 1,
	instrumental: false,
	plainLyrics: 'Casa azul.\n\nOtra casa.',
	syncedLyrics: null,
};

describe('temporary inspector preparation', () => {
	it('exposes complete preparation while keeping missing analysis explicit', async () => {
		const result = await inspectSong(record);
		expect(result.source.occurrences.map((o) => o.surface)).toEqual([
			'Casa',
			'azul',
			'Otra',
			'casa',
		]);
		expect(result.catalogue.work.unresolvedForms.length).toBe(3);
		if (result.completion.result.state !== 'PREPARED')
			throw new Error('Expected prepared catalogue');
		expect(result.completion.result.grammar.topics).toHaveLength(69);
		expect(result.completion.result.grammar.topics.every((t) => t.state === 'PENDING')).toBe(true);
		expect(result.dictionaryEntries).toEqual([]);
		expect(result.lesson.state).toBe('NEEDS_LESSON_ANALYSIS');
		expect(result.aiCalls).toBe(0);
		expect(result.persisted).toBe(false);
		expect(result.record).toEqual(record);
	});
	it('applies only whole-word annotations and exposes the changed work plan', async () => {
		const result = await inspectSong(record, {
			annotations: [{ start: 0, end: 4, reason: 'FOREIGN_LANGUAGE' }],
		});
		expect(result.catalogue.work.displayOnlyOccurrenceIds).toHaveLength(1);
		expect(result.source.text).toBe(record.plainLyrics);
		await expect(
			inspectSong(record, { annotations: [{ start: 1, end: 4, reason: 'VOCALIZATION' }] }),
		).rejects.toThrow();
	});
	it('reports missing topic analysis instead of inventing a matching excerpt', async () => {
		const result = await inspectSong(record, {
			focus: { topicCodes: ['PRESENT_SUBJUNCTIVE'], match: 'ANY' },
		});
		expect(result.lesson.state).toBe('NEEDS_TOPIC_ANALYSIS');
		await expect(inspectSong(record, { maxWords: 0 })).rejects.toThrow();
	});
});

import { MorphologyService } from '../../../lib/linguistics/MorphologyService';
import { KaikkiDictionaryService } from '../../../lib/linguistics/KaikkiDictionaryService';
import { parseApertium, emptyParadigm, lemmaKey } from '../../../lib/linguistics/adapters';
import { SongOrchestrator } from '../../../lib/pipelines/song/SongOrchestrator';
import { DictionaryIndex } from '../../../lib/pipelines/song/DictionaryIndex';

const morphology = () =>
	new MorphologyService({
		apertium: async () =>
			parseApertium(['ven'], [['ven/ver<vblex><pri><p3><pl>/venir<vblex><imp><p2><sg>', 'ven']]),
		unimorph: async (refs) => ({
			scans: 1,
			fallback: new Map(),
			paradigms: new Map(refs.map((ref) => [lemmaKey(ref), emptyParadigm(ref)])),
		}),
	});
const simpleRecord = { ...record, plainLyrics: 'One ven.' };
const reviewedOptions = { annotations: [{ start: 0, end: 3, reason: 'FOREIGN_LANGUAGE' }] };
const sourceInput = {
	text: 'ven.',
	passages: [{ start: 0, end: 4 }],
	segmentationVersion: 'test-v1',
};

describe('automatic dictionary enrichment', () => {
	it('includes observed words and all discovered lemmas in one preparation, skipping display-only words and reusing results', async () => {
		const requested: string[] = [];
		const provider = new KaikkiDictionaryService(async (input) => {
			const word = decodeURIComponent(
				new URL(String(input)).pathname.split('/').pop()!.slice(0, -6),
			);
			requested.push(word);
			return new Response(
				JSON.stringify({
					word,
					lang_code: 'es',
					pos: 'verb',
					senses: [{ glosses: ['synthetic meaning'] }],
				}),
			);
		});
		const analyzer = morphology();
		const first = await inspectSong(simpleRecord, reviewedOptions, analyzer, provider);
		expect(new Set(requested)).toEqual(new Set(['ven', 'ver', 'venir']));
		expect(first.dictionaryEvidence?.mode).toBe('SOURCE_EVIDENCE');
		expect(first.dictionaryEvidence?.lookups).toHaveLength(3);
		expect(first.morphology?.forms.find((f) => f.form === 'ven')?.lemmas).toEqual(['ver', 'venir']);
		expect(first.dictionaryEntries).toEqual([]);
		expect(first.aiCalls).toBe(0);
		expect(first.persisted).toBe(false);
		const repeated = await inspectSong(simpleRecord, reviewedOptions, analyzer, provider);
		expect(repeated.dictionaryEvidence?.stats).toMatchObject({ requested: 0, reused: 3 });
		expect(requested).toHaveLength(3);
	});
	it('preserves successful dictionary lookups and morphology when one word lookup fails', async () => {
		const provider = new KaikkiDictionaryService(async (input) => {
			const word = decodeURIComponent(
				new URL(String(input)).pathname.split('/').pop()!.slice(0, -6),
			);
			return word === 'ver'
				? new Response('', { status: 503 })
				: new Response(
						JSON.stringify({
							word,
							lang_code: 'es',
							pos: 'verb',
							senses: [{ glosses: ['synthetic meaning'] }],
						}),
					);
		});
		const result = await inspectSong(simpleRecord, reviewedOptions, morphology(), provider);
		expect(result.dictionaryEvidence?.stats).toMatchObject({ found: 2, failed: 1 });
		expect(result.morphology?.forms.find((f) => f.form === 'ven')?.candidateCount).toBe(2);
	});
	it('rejects mismatched dictionary coverage and results completed after coordinator clear', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'test-v1'), 'test-v1');
		const provider = new KaikkiDictionaryService(async () => new Response('', { status: 404 }));
		const valid = (
			await coordinator.prepareLexicon(sourceInput, morphology(), { dictionary: provider })
		).dictionaryEvidence!;
		await expect(
			coordinator.prepareLexicon(sourceInput, morphology(), {
				dictionary: { analyze: async () => ({ ...valid, seedWords: ['foreign'] }) },
			}),
		).rejects.toThrow('INVALID_ANALYSIS');
		await expect(
			coordinator.prepareLexicon(sourceInput, morphology(), {
				dictionary: { analyze: async () => ({ ...valid, lookups: [] }) },
			}),
		).rejects.toThrow('INVALID_ANALYSIS');
		await expect(
			coordinator.prepareLexicon(sourceInput, morphology(), {
				dictionary: {
					analyze: async () => {
						coordinator.clear();
						return valid;
					},
				},
			}),
		).rejects.toThrow('CANCELLED');
	});
});
