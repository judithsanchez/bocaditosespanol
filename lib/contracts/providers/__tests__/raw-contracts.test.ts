import { apertiumAnalysisResponseSchema } from '../apertium/raw/analysis-response';
import { apertiumSeparatorRowSchema } from '../apertium/raw/separator-row';
import { unimorphRowSchema } from '../unimorph/raw/row';
import { recordSchema } from '../lrclib/raw/record';
import { rawEntry } from '../kaikki/raw/entry';
import { anthropicMessageSchema } from '../anthropic/raw/message';

const marker = 'UNRETAINED_SYNTHETIC_CONTENT';

describe('raw provider contracts', () => {
	it.each(
		[null, {}, [[]], [['analysis']], [[1, 'surface']], [['analysis', 'surface', 'extra']]].map(
			(input) => ({ input }),
		),
	)('rejects malformed APy records (%#)', ({ input }) => {
		expect(apertiumAnalysisResponseSchema.safeParse(input).success).toBe(false);
	});
	it('retains native APy analyses and trailing surface whitespace', () => {
		const rows = [['casa/casa<n><f><sg>/casa<unmapped>', 'casa\n']];
		expect(apertiumAnalysisResponseSchema.parse(rows)).toEqual(rows);
	});
	it.each(['./*.', './.<sent>'])('accepts the supported separator %s', (native) => {
		expect(apertiumSeparatorRowSchema.safeParse([native, '.\n']).success).toBe(true);
	});
	it.each([
		['./<unknown>', '.'],
		['./*.', 'word'],
		['./*.', '.', 'extra'],
	])('rejects invalid separators (%#)', (...row) => {
		expect(apertiumSeparatorRowSchema.safeParse(row).success).toBe(false);
	});
	it.each(
		[
			null,
			['lemma', 'form'],
			['lemma', 'form', 'V', 'extra'],
			['lemma', ' ', 'V'],
			['lemma', 'form', null],
			['lemma', 'form', '\t'],
		].map((input) => ({ input })),
	)('rejects malformed UniMorph columns (%#)', ({ input }) => {
		expect(unimorphRowSchema.safeParse(input).success).toBe(false);
	});
	it('preserves spelling and unfamiliar UniMorph tags for the adapter', () => {
		const row = ['ver', 've', 'V;FUTURE_UNMAPPED_TAG'];
		expect(unimorphRowSchema.parse(row)).toEqual(row);
	});
	it('allows LRCLIB null lyrics and discards unused metadata', () => {
		const record = { id: 1, instrumental: true, plainLyrics: null, syncedLyrics: null };
		expect(recordSchema.parse({ ...record, ignored: marker })).toEqual(record);
		expect(recordSchema.safeParse({ ...record, instrumental: 'true' }).success).toBe(false);
	});
	it('strips unselected Kaikki fields at every retained record level', () => {
		const result = rawEntry.parse({
			word: 'example',
			lang_code: 'es',
			pos: 'noun',
			ignored: marker,
			senses: [
				{
					glosses: ['synthetic meaning'],
					examples: [{ text: marker }],
					form_of: [{ word: 'base', ignored: marker }],
				},
			],
			forms: [{ form: 'examples', source: marker }],
		});
		expect(JSON.stringify(result)).not.toContain(marker);
		expect(result.senses[0]).toMatchObject({
			glosses: ['synthetic meaning'],
			tags: [],
			form_of: [{ word: 'base' }],
		});
		expect(result.forms[0]).toEqual({ form: 'examples', tags: [], raw_tags: [] });
	});
	it('projects only the Anthropic envelope fields needed for accounting', () => {
		expect(
			anthropicMessageSchema.parse({
				model: 'claude-sonnet-4-6',
				content: [{ type: 'text', text: marker }],
				ignored: marker,
			}),
		).toEqual({ model: 'claude-sonnet-4-6', content: [{ type: 'text' }] });
	});
	it.each([
		null,
		{},
		{ model: 'claude-sonnet-4-6', content: null },
		{ model: 'claude-sonnet-4-6', content: [{ text: marker }] },
		{ model: 'invalid', content: [] },
	])('rejects malformed Anthropic envelopes (%#)', (input) => {
		expect(anthropicMessageSchema.safeParse(input).success).toBe(false);
	});
});
