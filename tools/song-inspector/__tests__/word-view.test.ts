export {};
const { build, matches } = require('../word-view.js');
const occurrence = (id: string, surface: string, reason?: string) => ({
	occurrenceId: id,
	surface,
	displayOnlyReason: reason,
});
const form = (ids: string[], lemmas: string[] = []) => ({
	occurrenceIds: ids,
	lemmas,
	lemmaKeys: lemmas,
	sources: [],
});
const entry = (word: string, pos: string, gloss: string, references: unknown[] = []) => ({
	word,
	partOfSpeech: pos,
	senses: [{ englishGlosses: [gloss], references, tags: [], rawTags: [], topics: [] }],
	forms: [],
});
const lookup = (word: string, entries: unknown[]) => ({ word, entries, state: 'FOUND' });
const input = () => ({
	source: { occurrences: [occurrence('1', 'Ven'), occurrence('2', 'ven')] },
	morphology: {
		forms: [form(['1', '2'], ['ver', 'venir'])],
		paradigms: [
			{ key: 'ver', lemma: 'ver', forms: [{ form: 'vemos' }] },
			{ key: 'venir', lemma: 'venir', forms: [] },
		],
	},
	lookups: [{ occurrenceId: '1', state: 'UNRESOLVED' }],
});
describe('unified word presentation joins', () => {
	it('groups casing while preserving every occurrence and both ambiguous lemmas', () => {
		const report = input(),
			result = build(report);
		expect(result).toHaveLength(1);
		expect(result[0].surfaces).toEqual(['Ven', 'ven']);
		expect(result[0].occurrences).toHaveLength(2);
		expect(result[0].paradigms.map((p: { lemma: string }) => p.lemma)).toEqual(['ver', 'venir']);
		expect(result[0].lookups).toEqual(report.lookups);
	});
	it('preserves accents, apostrophes, truncations and occurrence-specific routing', () => {
		const data = {
			source: {
				occurrences: ['aca', 'acá', 'aca\u0301', "pa'", 'pa', 'sala-', 'sala'].map((s, i) =>
					occurrence(String(i), s, i === 2 ? 'FOREIGN_LANGUAGE' : undefined),
				),
			},
		};
		const rows = build(data);
		expect(rows.map((r: { key: string }) => r.key)).toEqual([
			'aca',
			'acá',
			"pa'",
			'pa',
			'sala-',
			'sala',
		]);
		expect(rows[1].occurrences[1].displayOnlyReason).toBe('FOREIGN_LANGUAGE');
		expect(rows[1].morphology).toEqual([]);
	});
	it('keeps senses and POS alternatives separate, follows fetched references safely through cycles', () => {
		const ref = (word: string) => ({ word, kind: 'FORM_OF', lookupAllowed: true });
		const data = {
			...input(),
			dictionaryEvidence: {
				lookups: [
					lookup('ven', [entry('ven', 'VERB', 'form of ver', [ref('ver')])]),
					lookup('ver', [
						entry('ver', 'VERB', 'to see', [ref('ven')]),
						entry('ver', 'NOUN', 'another sense'),
					]),
					lookup('venir', [entry('venir', 'VERB', 'to come')]),
					lookup('unrelated', [entry('unrelated', 'NOUN', 'excluded')]),
				],
			},
		};
		const g = build(data)[0];
		expect(g.dictionary.map((d: { row: { word: string } }) => d.row.word)).toEqual([
			'ven',
			'ver',
			'venir',
		]);
		expect(g.dictionary[1].row.entries).toHaveLength(2);
		expect(matches(g, 'see')).toBe(true);
		expect(matches(g, 'come')).toBe(true);
		expect(matches(g, 'unrelated')).toBe(false);
	});
	it('does not fetch missing targets, follow unsupported references, or create extra occurrences from paradigms', () => {
		const data = {
			...input(),
			dictionaryEvidence: {
				lookups: [
					lookup('ven', [
						entry('ven', 'VERB', 'meaning', [
							{ word: 'missing', lookupAllowed: true },
							{ word: 'blocked', lookupAllowed: false },
						]),
					]),
					lookup('blocked', []),
				],
			},
			morphologyCandidates: {
				candidates: [
					{ spelling: 'ven', lemma: 'ver' },
					{ spelling: 'vemos', lemma: 'ver' },
				],
			},
		};
		const before = JSON.stringify(data),
			rows = build(data);
		expect(rows).toHaveLength(1);
		expect(rows[0].dictionary).toHaveLength(1);
		expect(rows[0].candidates).toEqual([{ spelling: 'ven', lemma: 'ver' }]);
		expect(JSON.stringify(data)).toBe(before);
	});
});
