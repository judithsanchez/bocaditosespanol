import {z} from 'zod';
import {parse, requireCondition} from './errors';
import type {SourceInput, SourceRange} from './source';

const recordSchema = z.object({id: z.number().int().positive(), instrumental: z.boolean(),
	plainLyrics: z.string().nullable(), syncedLyrics: z.string().nullable()});

/** Pure adapter: caller fetches once with no-store; never persist its input/output. */
export function lrclibSourceInput(input: unknown): {recordId: number; format: 'PLAIN' | 'SYNCED_TEXT'; source: SourceInput} {
	const record = parse(recordSchema, input, 'INVALID_SOURCE');
	requireCondition(!record.instrumental, 'INVALID_SOURCE');
	let text = record.plainLyrics ?? '', format: 'PLAIN' | 'SYNCED_TEXT' = 'PLAIN';
	if (!text.trim()) {
		format = 'SYNCED_TEXT';
		const cues: Array<{time: number; text: string}> = [];
		for (const line of (record.syncedLyrics ?? '').split(/\r\n|\n|\r/u)) {
			if (!line.trim() || /^\[(?:ar|al|ti|au|by|offset|re|ve|length):[^\]]*\]\s*$/iu.test(line)) continue;
			const match = /^(?:\[\d+:\d{2}(?:\.\d+)?\])+[ \t]*(.*)$/u.exec(line);
			requireCondition(match, 'INVALID_SOURCE');
			// Multiple timestamps mean repeated occurrences. Preserve their multiplicity.
			const prefix = line.slice(0, line.length - match[1].length);
			for (const timestamp of prefix.matchAll(/\[(\d+):(\d{2}(?:\.\d+)?)\]/gu)) {
				requireCondition(Number(timestamp[2]) < 60, 'INVALID_SOURCE');
				cues.push({time: Number(timestamp[1]) * 60 + Number(timestamp[2]), text: match[1]});
			}
		}
		text = cues.sort((a, b) => a.time - b.time).map(cue => cue.text).join('\n');
	}
	requireCondition(text.trim(), 'INVALID_SOURCE');
	// Blank-line blocks are a mechanical initial passage policy, not semantic analysis.
	const passages: SourceRange[] = [];
	const separator = /(?:\r?\n|\r(?!\n))[\t ]*(?:\r?\n|\r(?!\n))(?:[\t ]*(?:\r?\n|\r(?!\n)))*/gu;
	let start = 0;
	for (const match of text.matchAll(separator)) {
		if (text.slice(start, match.index).trim()) passages.push({start, end: match.index!});
		start = match.index! + match[0].length;
	}
	if (text.slice(start).trim()) passages.push({start, end: text.length});
	return {recordId: record.id, format, source: {text, passages,
		segmentationVersion: 'lrclib-blank-blocks-intl-v1'}};
}
