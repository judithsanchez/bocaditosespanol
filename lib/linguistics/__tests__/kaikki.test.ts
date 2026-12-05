import { dictionaryEvidenceEntrySchema } from '../../contracts/providers/kaikki/entry';
import { dictionarySeeds } from '../../pipelines/song/dictionary-evidence';
import { prepareSource } from '../../pipelines/song/source';
import {
	KaikkiDictionaryService,
	kaikkiUrl,
	lookupWordSchema,
	parseKaikki,
} from '../KaikkiDictionaryService';

const at = '2026-12-04T12:00:00.000Z';
const record = (
	word: string,
	pos = 'noun',
	senses: unknown[] = [{ glosses: ['synthetic meaning'] }],
) => ({ word, lang_code: 'es', pos, senses });
const body = (...entries: unknown[]) => entries.map((e) => JSON.stringify(e)).join('\n');
const lookup = (word: string, ...entries: unknown[]) => parseKaikki(word, body(...entries), at);

describe('Kaikki source projection', () => {
	it('keeps senses and POS alternatives separate without manufacturing accepted translations', () => {
		const result = lookup(
			'example',
			record('example', 'noun', [
				{ glosses: ['same wording'], tags: ['regional'] },
				{ glosses: ['same wording'] },
			]),
			record('example', 'verb', [
				{ form_of: [{ word: 'base' }], tags: ['form-of'], glosses: ['synthetic form description'] },
			]),
		);
		expect(result.state).toBe('FOUND');
		expect(result.entries).toHaveLength(2);
		expect(result.entries[0].senses).toHaveLength(2);
		expect(result.entries[0].senses[0].key).not.toBe(result.entries[0].senses[1].key);
		expect(result.entries[0].senses[1].tags).toEqual([]);
		expect(result.entries[1].senses[0].kind).toBe('FORM_REFERENCE');
		expect(JSON.stringify(result)).not.toContain('englishTranslations');
	});
	it('strips unselected quotation, example, audio and etymology fields and preserves labels/forms', () => {
		const result = lookup('example', {
			...record('example', 'noun', [
				{
					glosses: ['synthetic gloss'],
					raw_tags: ['label'],
					topics: ['topic'],
					examples: [{ text: 'PRIVATE_SENTINEL' }],
				},
			]),
			etymology_number: 2,
			etymology_text: 'PRIVATE_SENTINEL',
			sounds: [{ audio: 'PRIVATE_SENTINEL' }],
			forms: [{ form: 'two tokens', tags: ['plural'], source: 'PRIVATE_SENTINEL' }],
		});
		expect(JSON.stringify(result)).not.toContain('PRIVATE_SENTINEL');
		expect(result.entries[0]).toMatchObject({
			etymologyNumber: '2',
			forms: [{ form: 'two tokens', tags: ['plural'], rawTags: [] }],
		});
		expect(
			dictionaryEvidenceEntrySchema.safeParse({ ...result.entries[0], examples: [] }).success,
		).toBe(false);
	});
	it('reports invalid and foreign rows without losing good rows or inventing missing meanings', () => {
		const result = lookup(
			'example',
			record('example'),
			{ ...record('example'), lang_code: 'en' },
			record('other'),
			{ ...record('example'), senses: [{ glosses: [7] }] },
		);
		expect(result).toMatchObject({ state: 'PARTIAL', invalidRecords: 3 });
		expect(result.entries).toHaveLength(1);
		expect(lookup('example', record('example', 'unexpected', [])).entries[0]).toMatchObject({
			partOfSpeech: null,
			senses: [],
		});
		expect(parseKaikki('example', 'not json', at)).toMatchObject({
			state: 'FAILED',
			invalidRecords: 1,
		});
	});
	it('preserves accents and apostrophes, and rejects unsafe or truncated lookup labels', () => {
		expect(kaikkiUrl('acá')).toContain('ac%C3%A1.jsonl');
		expect(kaikkiUrl("pa'")).not.toBe(kaikkiUrl('pa'));
		for (const word of [
			'a and b',
			'sala-',
			'../../private',
			'https://example.test',
			'_prefix_re_base',
		])
			expect(lookupWordSchema.safeParse(word).success).toBe(false);
		const result = lookup(
			'example',
			record('example', 'pron', [
				{ glosses: ['description'], form_of: [{ word: 'a and b', extra: 'qualification' }] },
			]),
		);
		expect(result.entries[0].senses[0].references[0]).toMatchObject({
			word: 'a and b',
			extra: 'qualification',
			lookupAllowed: false,
		});
	});
	it('retains source attribution, retrieval time and content checksum', () => {
		const first = lookup('example', record('example')),
			second = lookup('example', record('example'));
		expect(first.provenance).toEqual(second.provenance);
		expect(first.provenance!.sha256).toMatch(/^[a-f0-9]{64}$/);
		expect(first.provenance!.wiktionaryUrl).toBe('https://en.wiktionary.org/wiki/example#Spanish');
	});
	it('seeds standalone eligible words without source order or foreign/vocal annotations', () => {
		const text = "One casa Casa pa' sala-.";
		const source = prepareSource({
			text,
			passages: [{ start: 0, end: text.length }],
			segmentationVersion: 'test-v1',
			displayOnlySpans: [{ start: 0, end: 3, reason: 'FOREIGN_LANGUAGE' }],
		});
		expect(dictionarySeeds(source, null)).toEqual(['casa', "pa'", 'sala-']);
	});
});

describe('bounded dictionary requests', () => {
	it('follows atomic alternatives with cycle protection and reuses all results', async () => {
		const requested: string[] = [];
		const fetcher: typeof fetch = async (input) => {
			const word = decodeURIComponent(
				new URL(String(input)).pathname
					.split('/')
					.pop()!
					.replace(/\.jsonl$/, ''),
			);
			requested.push(word);
			return new Response(
				body(
					record(word, 'noun', [
						{
							glosses: ['synthetic'],
							alt_of: [{ word: word === 'alpha' ? 'beta' : 'alpha' }, { word: 'a and b' }],
						},
					]),
				),
			);
		};
		const trial = new KaikkiDictionaryService(fetcher),
			first = await trial.analyze(['alpha', 'alpha']);
		expect(requested).toEqual(['alpha', 'beta']);
		expect(
			first.relations
				.filter((r) => r.target === 'a and b')
				.every((r) => r.state === 'NOT_FOLLOWED'),
		).toBe(true);
		expect(first.lookups).toHaveLength(2);
		expect(first.aiCalls).toBe(0);
		expect(first.acceptedDictionaryWrites).toBe(0);
		const repeated = await trial.analyze(['alpha']);
		expect(repeated.stats).toMatchObject({ requested: 0, reused: 2 });
		expect(repeated.lookups).toEqual(first.lookups);
	});
	it('keeps missing, failed, unsupported and malformed results distinct, without leaking provider errors', async () => {
		const trial = new KaikkiDictionaryService(async (input) => {
			const url = String(input);
			if (url.endsWith('/missing.jsonl')) return new Response('', { status: 404 });
			if (url.endsWith('/broken.jsonl')) return new Response('bad json');
			throw new Error('PRIVATE_PROVIDER_MESSAGE');
		});
		const result = await trial.analyze(['missing', 'broken', 'failed', 'bad/path']);
		expect(result.stats).toMatchObject({ notFound: 1, failed: 2, skipped: 1, requested: 3 });
		expect(JSON.stringify(result)).not.toContain('PRIVATE_PROVIDER_MESSAGE');
		expect((await trial.analyze(['missing', 'failed'])).stats.requested).toBe(0);
	});
	it('limits traversal depth and exposes unresolved relation targets', async () => {
		const words = ['a', 'b', 'c', 'd', 'e'];
		const trial = new KaikkiDictionaryService(async (input) => {
			const word = new URL(String(input)).pathname.split('/').pop()!.slice(0, -6);
			return new Response(
				body(record(word, 'verb', [{ form_of: [{ word: words[words.indexOf(word) + 1] }] }])),
			);
		});
		const result = await trial.analyze(['a']);
		expect(result.lookups.map((l) => l.word)).toEqual(['a', 'b', 'c', 'd']);
		expect(result.relations.at(-1)).toMatchObject({ target: 'e', state: 'NOT_FOLLOWED' });
	});
	it('rejects oversized responses and invalidates in-flight work on clear', async () => {
		const large = new KaikkiDictionaryService(async () => new Response('x'.repeat(2_000_001)));
		expect((await large.analyze(['large'])).lookups[0].state).toBe('FAILED');
		let release!: (r: Response) => void;
		const pending = new KaikkiDictionaryService(
			async () =>
				new Promise<Response>((resolve) => {
					release = resolve;
				}),
		);
		const run = pending.analyze(['example']);
		await Promise.resolve();
		pending.clear();
		release(new Response(body(record('example'))));
		await expect(run).rejects.toThrow('DICTIONARY_CLEARED');
		expect(pending.status().running).toBe(false);
	});
});
