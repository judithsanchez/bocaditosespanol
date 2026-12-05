import { prepareSource, passageKey } from '../source';
import { writtenTokens } from '../tokenization';
import { source, sourceInput } from './fixtures';

describe('written tokens', () => {
	test.each([
		["pa' caminar", ["pa'", 'caminar']],
		["'el papel", ["'el", 'papel']],
		['palabra-', ['palabra-']],
		['pa’ caminar', ['pa’', 'caminar']],
		["'hola mundo'", ['hola', 'mundo']],
		['‘hola mundo’', ['hola', 'mundo']],
		["d'Artagnan", ["d'Artagnan"]],
		['Un 38,', ['Un', '38']],
		['co-operar', ['co', 'operar']],
		['hola—adiós', ['hola', 'adiós']],
		['calle-33', ['calle', '33']],
		['hola - adiós', ['hola', 'adiós']],
		['(wuh)', ['wuh']],
		['One, two.', ['One', 'two']],
		['😀 cafe\u0301', ['cafe\u0301']],
	] as Array<[string, string[]]>)('preserves written units in %s', (text, expected) => {
		expect(writtenTokens(text).map((w) => w.surface)).toEqual(expected);
	});
	test('flags orthography without deciding language or meaning', () => {
		expect(writtenTokens("(pa' 38 palabra-)").map((w) => w.orthography)).toEqual([
			['APOSTROPHE', 'PARENTHETICAL'],
			['NUMERIC', 'PARENTHETICAL'],
			['TRAILING_HYPHEN', 'PARENTHETICAL'],
		]);
	});
});

describe('source preparation', () => {
	test.each([
		"'Hola. Adiós'.",
		'(Hola. Adiós.)',
		'😀 ¡Sí! Otra frase.',
		"pa' caminar",
		"'el papel",
	])('keeps exact source and sentence spans across %s', (text) => {
		const prepared = source(text);
		expect(prepared.text).toBe(text);
		for (const o of prepared.occurrences) {
			expect(text.slice(o.sourceStart, o.sourceEnd)).toBe(o.surface);
			expect(
				prepared.sentences
					.find((s) => s.sentenceId === o.sentenceId)!
					.content.slice(o.start, o.end),
			).toBe(o.surface);
		}
	});
	test('retains repeated occurrences but counts equivalent passages once', () => {
		const prepared = source();
		expect(prepared.fullSongWordCount).toBe(6);
		expect(prepared.countedWordCount).toBe(4);
		expect(prepared.passages.map((p) => p.retained)).toEqual([true, true, false]);
		expect(new Set(prepared.occurrences.map((o) => o.occurrenceId)).size).toBe(6);
		expect(passageKey(' ÉL  habló.')).toBe(passageKey('él habló.'));
		expect(passageKey('Él habló.')).not.toBe(passageKey('El hablo.'));
		expect(passageKey('Casa azul!')).not.toBe(passageKey('Casa azul.'));
	});
	test.each([
		{ ...sourceInput('Hola mundo.'), passages: [{ start: 0, end: 4 }] },
		{
			...sourceInput("pa' caminar"),
			sentences: [
				{ start: 0, end: 2 },
				{ start: 2, end: 11 },
			],
		},
		{
			...sourceInput('😀 Hola.'),
			sentences: [
				{ start: 0, end: 1 },
				{ start: 1, end: 8 },
			],
		},
		sourceInput('...'),
	])('rejects missing text, split marked tokens, surrogate splits or empty inventory', (input) => {
		expect(() => prepareSource(input)).toThrow('INVALID_SOURCE');
	});
	test('preserves parenthetical Spanish and applies only supplied foreign/vocal annotations', () => {
		const input = sourceInput('One two. (wuh) (sí). Casa.');
		const prepared = prepareSource({
			...input,
			displayOnlySpans: [
				{ start: 0, end: 7, reason: 'FOREIGN_LANGUAGE' },
				{ start: 9, end: 14, reason: 'VOCALIZATION' },
			],
		});
		expect(prepared.occurrences.filter((o) => o.displayOnlyReason).map((o) => o.surface)).toEqual([
			'One',
			'two',
			'wuh',
		]);
		expect(prepared.occurrences.find((o) => o.surface === 'sí')!.displayOnlyReason).toBeNull();
		expect(prepared.fullSongWordCount).toBe(5);
	});
	test.each([
		{ displayOnlySpans: [{ start: 1, end: 3, reason: 'FOREIGN_LANGUAGE' }] },
		{ displayOnlySpans: [{ start: 3, end: 4, reason: 'VOCALIZATION' }] },
		{ displayOnlySpans: [{ start: 0, end: 99, reason: 'VOCALIZATION' }] },
		{
			displayOnlySpans: [
				{ start: 0, end: 7, reason: 'FOREIGN_LANGUAGE' },
				{ start: 4, end: 7, reason: 'VOCALIZATION' },
			],
		},
	])('rejects incomplete, empty or overlapping annotation spans', ({ displayOnlySpans }) => {
		expect(() => prepareSource({ ...sourceInput('One two.'), displayOnlySpans })).toThrow(
			'INVALID_SOURCE',
		);
	});
});
