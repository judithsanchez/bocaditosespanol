/** Orthographic units only. No language, lemma or meaning is inferred here. */
export const TOKENIZER_VERSION = 'intl-es-marked-forms-v2' as const;
export interface WrittenToken {
	surface: string;
	start: number;
	end: number;
	orthography: Array<'APOSTROPHE' | 'TRAILING_HYPHEN' | 'NUMERIC' | 'PARENTHETICAL'>;
}

export function writtenTokens(text: string): WrittenToken[] {
	const segments = Array.from(new Intl.Segmenter('es', { granularity: 'word' }).segment(text));
	// Paired quotation marks remain punctuation. Unpaired adjacent apostrophes
	// stay with the word as possible elision marks, never an automatic expansion.
	const quotes = new Set<number>();
	for (const match of text.matchAll(
		/(?<![\p{L}\p{M}\p{N}])(['‘])(?=\p{L})[^\r\n]*?(['’])(?![\p{L}\p{M}\p{N}])/gu,
	)) {
		if ((match[1] === "'" && match[2] !== "'") || (match[1] === '‘' && match[2] !== '’')) continue;
		quotes.add(match.index!);
		quotes.add(match.index! + match[0].length - 1);
	}
	let depth = 0,
		cursor = 0;
	return segments
		.filter((s) => s.isWordLike)
		.map((s) => {
			let start = s.index,
				end = start + s.segment.length;
			while (cursor < start) {
				if (text[cursor] === '(') depth++;
				if (text[cursor] === ')') depth = Math.max(0, depth - 1);
				cursor++;
			}
			const orthography: WrittenToken['orthography'] = [];
			if (
				start > 0 &&
				/['’‘]/u.test(text[start - 1]) &&
				!quotes.has(start - 1) &&
				(start < 2 || !/[\p{L}\p{M}\p{N}]/u.test(text[start - 2]))
			)
				start--;
			if (
				end < text.length &&
				/['’]/u.test(text[end]) &&
				!quotes.has(end) &&
				!/[\p{L}\p{M}\p{N}]/u.test(text[end + 1] ?? '')
			)
				end++;
			if (
				text[end] === '-' &&
				/\p{L}/u.test(s.segment) &&
				(end + 1 === text.length || /[\s,.;:!?"'’”)]/u.test(text[end + 1]))
			) {
				end++;
				orthography.push('TRAILING_HYPHEN');
			}
			const surface = text.slice(start, end);
			if (/['’‘]/u.test(surface)) orthography.push('APOSTROPHE');
			if (/\p{N}/u.test(surface) && !/\p{L}/u.test(surface)) orthography.push('NUMERIC');
			if (depth) orthography.push('PARENTHETICAL');
			return { surface, start, end, orthography };
		});
}
