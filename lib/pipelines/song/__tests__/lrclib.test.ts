import { lrclibSourceInput } from '../lrclib';
import { prepareSource } from '../source';

const record = {
	id: 1,
	instrumental: false,
	plainLyrics: 'Hola.\n\nOtra frase.',
	syncedLyrics: '[00:01.00]Other text.',
};
describe('LRCLIB source selection', () => {
	test('prefers unchanged plain text, including case and blank lines', () => {
		const selected = lrclibSourceInput(record);
		expect(selected.format).toBe('PLAIN');
		expect(selected.recordId).toBe(1);
		expect(selected.source.text).toBe(record.plainLyrics);
		expect(selected.source.passages).toHaveLength(2);
		expect(prepareSource(selected.source).fullSongWordCount).toBe(3);
	});
	test.each(['\n', '\r\n', '\r'])('distinguishes line breaks from blank blocks (%j)', (newline) => {
		const single = lrclibSourceInput({ ...record, plainLyrics: `Hola.${newline}Adiós.` });
		const blank = lrclibSourceInput({
			...record,
			plainLyrics: `Hola.${newline} \t${newline}Adiós.`,
		});
		expect(single.source.passages).toHaveLength(1);
		expect(blank.source.passages).toHaveLength(2);
		expect(prepareSource(blank.source).fullSongWordCount).toBe(2);
	});
	test('orders multi-timestamp repetitions and strips metadata in the fallback', () => {
		const selected = lrclibSourceInput({
			...record,
			plainLyrics: null,
			syncedLyrics: '[ar:Synthetic]\n[00:01.00][00:03.00]Hola.\n[00:02.00]Adiós.',
		});
		expect(selected.format).toBe('SYNCED_TEXT');
		expect(selected.source.text).toBe('Hola.\nAdiós.\nHola.');
		expect(prepareSource(selected.source).fullSongWordCount).toBe(3);
	});
	test.each([
		{ instrumental: true },
		{ plainLyrics: null, syncedLyrics: null },
		{ plainLyrics: '', syncedLyrics: 'untimed text' },
		{ plainLyrics: '', syncedLyrics: '[00:99]Hola.' },
		{ plainLyrics: '', syncedLyrics: '[ar:Synthetic]' },
		{ id: -1 },
	])('rejects unusable records without leaking source in the error', (change) => {
		expect(() => lrclibSourceInput({ ...record, ...change })).toThrow(/^INVALID_SOURCE$/);
	});
});
