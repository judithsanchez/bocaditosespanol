import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {version} from '../../contracts/domain';
import {parse, requireCondition} from './errors';
import {writtenTokens, TOKENIZER_VERSION, type WrittenToken} from './tokenization';

const rangeSchema = z.object({start: z.number().int().nonnegative(), end: z.number().int().positive()}).strict();
export type SourceRange = z.infer<typeof rangeSchema>;
export const sourceInputSchema = z.object({
	text: z.string().min(1), segmentationVersion: version,
	// Passage boundaries are supplied explicitly. Sentence boundaries can use Intl.
	passages: z.array(rangeSchema).min(1), sentences: z.array(rangeSchema).min(1).optional(),
	// Caller-reviewed classifications, never inferred from spelling/parentheses alone.
	displayOnlySpans: z.array(rangeSchema.extend({reason: z.enum(['FOREIGN_LANGUAGE', 'VOCALIZATION'])})).default([]),
}).strict();
export type SourceInput = z.input<typeof sourceInputSchema>;
export interface PreparedSentence extends SourceRange {sentenceId: string; content: string}
export interface PreparedOccurrence extends SourceRange {
	occurrenceId: string; sentenceId: string; surface: string;
	sourceStart: number; sourceEnd: number; passageId: string;
	orthography: WrittenToken['orthography'];
	displayOnlyReason: 'FOREIGN_LANGUAGE' | 'VOCALIZATION' | null;
}
export interface PreparedPassage extends SourceRange {passageId: string; retained: boolean; wordCount: number}
/** Entire object is temporary. Never serialize it to logs, queues or storage. */
export interface PreparedSource {
	text: string; segmentationVersion: string; tokenizerVersion: typeof TOKENIZER_VERSION;
	sentences: PreparedSentence[]; occurrences: PreparedOccurrence[]; passages: PreparedPassage[];
	fullSongWordCount: number; countedWordCount: number;
}

function checkRanges(text: string, ranges: SourceRange[]): void {
	let end = 0;
	const splitsCodePoint = (index: number) => index > 0 && index < text.length &&
		/[\uD800-\uDBFF]/u.test(text[index - 1]) && /[\uDC00-\uDFFF]/u.test(text[index]);
	for (const range of ranges) {
		requireCondition(range.start >= end && range.end > range.start && range.end <= text.length &&
			!splitsCodePoint(range.start) && !splitsCodePoint(range.end) &&
			!text.slice(end, range.start).trim() && text.slice(range.start, range.end).trim(), 'INVALID_SOURCE');
		end = range.end;
	}
	requireCondition(!text.slice(end).trim(), 'INVALID_SOURCE');
}

/** D30: case/whitespace equivalence only; punctuation, accents and wording survive. */
export function passageKey(text: string): string {
	return text.normalize('NFC').toLocaleLowerCase('es').trim().replace(/\s+/gu, ' ');
}

export function prepareSource(input: unknown): PreparedSource {
	const source = parse(sourceInputSchema, input, 'INVALID_SOURCE');
	checkRanges(source.text, source.passages);
	const sentenceRanges = source.sentences ?? Array.from(
		new Intl.Segmenter('es', {granularity: 'sentence'}).segment(source.text),
		segment => ({start: segment.index, end: segment.index + segment.segment.length}),
	).filter(r => source.text.slice(r.start, r.end).trim());
	checkRanges(source.text, sentenceRanges);
	const sentences = sentenceRanges.map(range => ({...range, sentenceId: randomUUID(),
		content: source.text.slice(range.start, range.end)}));
	const seen = new Set<string>();
	const passages = source.passages.map(range => {
		const key = passageKey(source.text.slice(range.start, range.end));
		const retained = !seen.has(key); seen.add(key);
		return {...range, passageId: randomUUID(), retained, wordCount: 0};
	});
	const originalWords = writtenTokens(source.text);
	const occurrences: PreparedOccurrence[] = [];
	let passageIndex = 0, wordIndex = 0;
	for (const sentence of sentences) {
		while (wordIndex < originalWords.length && originalWords[wordIndex].start < sentence.end) {
			const original = originalWords[wordIndex++];
			const sourceStart = original.start, sourceEnd = original.end;
			requireCondition(sourceStart >= sentence.start && sourceEnd <= sentence.end, 'INVALID_SOURCE');
			const word = {...original, start: sourceStart - sentence.start, end: sourceEnd - sentence.start};
			while (passageIndex < passages.length && passages[passageIndex].end <= sourceStart) passageIndex++;
			const passage = passages[passageIndex];
			requireCondition(passage && sourceStart >= passage.start && sourceEnd <= passage.end, 'INVALID_SOURCE');
			passage.wordCount++;
			occurrences.push({...word, occurrenceId: randomUUID(), sentenceId: sentence.sentenceId,
				sourceStart, sourceEnd, passageId: passage.passageId, displayOnlyReason: null});
		}
	}
	requireCondition(occurrences.length > 0, 'INVALID_SOURCE');
	// Reject supplied boundaries that split a word and change the token inventory.
	requireCondition(originalWords.length === occurrences.length && originalWords.every((w, i) =>
		w.start === occurrences[i].sourceStart && w.surface === occurrences[i].surface), 'INVALID_SOURCE');
	let previousEnd = 0;
	for (const span of source.displayOnlySpans) {
		requireCondition(span.start >= previousEnd && span.end > span.start && span.end <= source.text.length, 'INVALID_SOURCE');
		const affected = occurrences.filter(o => o.sourceStart < span.end && o.sourceEnd > span.start);
		requireCondition(affected.length && affected.every(o => o.sourceStart >= span.start && o.sourceEnd <= span.end), 'INVALID_SOURCE');
		affected.forEach(o => { o.displayOnlyReason = span.reason; });
		previousEnd = span.end;
	}
	return {text: source.text, segmentationVersion: source.segmentationVersion, tokenizerVersion: TOKENIZER_VERSION,
		sentences, occurrences, passages, fullSongWordCount: occurrences.length,
		countedWordCount: passages.filter(p => p.retained).reduce((n, p) => n + p.wordCount, 0)};
}
