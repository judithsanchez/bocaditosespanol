/** Conservative offline English routing. Caller annotations take precedence.
 * Scores are language distances, not probabilities; short/ambiguous lines stay analyzable. */
exports.route = async (source) => {
	const { francAll } = await import('franc-min');
	const spans = [...(source.displayOnlySpans ?? [])],
		decisions = [];
	for (const match of source.text.matchAll(/[^\r\n]+/gu)) {
		const text = match[0],
			words = text.toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [];
		const countIn =
			words.length >= 3 &&
			words.every((w) =>
				['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].includes(w),
			);
		const anchors = words.filter((w) =>
			[
				'i',
				'you',
				'the',
				'like',
				'live',
				'with',
				'your',
				'my',
				'this',
				'that',
				'have',
				"don't",
				'love',
				'is',
				'are',
			].includes(w),
		).length;
		const spanish = words.some((w) =>
			[
				'el',
				'la',
				'los',
				'las',
				'de',
				'del',
				'que',
				'qué',
				'yo',
				'tú',
				'una',
				'un',
				'por',
				'para',
				'con',
				'es',
				'en',
			].includes(w),
		);
		const ranked = francAll(text, { only: ['eng', 'spa'], minLength: 15 });
		if (
			!countIn &&
			!(anchors >= 2 && !spanish && ranked[0]?.[0] === 'eng' && ranked[1]?.[1] < 0.85)
		)
			continue;
		for (const token of text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu)) {
			const start = match.index + token.index,
				end = start + token[0].length;
			if (!spans.some((s) => start < s.end && end > s.start))
				spans.push({ start, end, reason: 'FOREIGN_LANGUAGE' });
		}
		decisions.push({
			start: match.index,
			end: match.index + text.length,
			reason: 'English line',
			method: countIn ? 'count-in' : 'franc + lexical anchors',
		});
	}
	return {
		source: { ...source, displayOnlySpans: spans.sort((a, b) => a.start - b.start) },
		decisions,
	};
};
