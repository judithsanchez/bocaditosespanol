// Presentation joins only: no grammatical inference, requests, or persistence.
(function (root, factory) {
	if (typeof module === 'object' && module.exports) module.exports = factory();
	else root.wordView = factory();
})(typeof globalThis === 'object' ? globalThis : this, () => {
	'use strict';
	const key = (s) => s.normalize('NFC').toLocaleLowerCase('es');
	function build(data) {
		const groups = new Map(),
			byOccurrence = new Map(),
			paradigms = new Map((data.morphology?.paradigms || []).map((p) => [p.key, p]));
		for (const row of data.morphology?.forms || [])
			for (const id of row.occurrenceIds) byOccurrence.set(id, row);
		const dictionary = new Map(
			(data.dictionaryEvidence?.lookups || []).map((r) => [r.word.normalize('NFC'), r]),
		);
		const lookups = new Map((data.lookups || []).map((r) => [r.occurrenceId, r]));
		const candidates = new Map();
		for (const c of data.morphologyCandidates?.candidates || []) {
			const k = key(c.spelling);
			if (!candidates.has(k)) candidates.set(k, []);
			candidates.get(k).push(c);
		}
		for (const occurrence of data.source.occurrences) {
			const k = key(occurrence.surface);
			if (!groups.has(k))
				groups.set(k, {
					key: k,
					surfaces: [],
					occurrences: [],
					morphology: [],
					paradigms: [],
					dictionary: [],
					lookups: [],
					candidates: candidates.get(k) || [],
				});
			const g = groups.get(k);
			g.occurrences.push(occurrence);
			if (!g.surfaces.includes(occurrence.surface)) g.surfaces.push(occurrence.surface);
			const m = byOccurrence.get(occurrence.occurrenceId);
			if (m && !g.morphology.includes(m)) g.morphology.push(m);
			const lookup = lookups.get(occurrence.occurrenceId);
			if (lookup) g.lookups.push(lookup);
		}
		for (const g of groups.values()) {
			const lemmaKeys = new Set(g.morphology.flatMap((m) => m.lemmaKeys));
			g.paradigms = [...lemmaKeys].map((k) => paradigms.get(k)).filter(Boolean);
			const vocabularyTargets = new Set(
				g.paradigms.map((p) => JSON.stringify([key(p.lemma), p.partOfSpeech])),
			);
			// Preserve exact reference spelling, provenance and POS-separated entries. A link is not a sense match.
			const queue = [
					{ word: g.key, relation: 'Written form' },
					...[...new Set(g.morphology.flatMap((m) => m.lemmas))].map((word) => ({
						word,
						relation: 'Candidate lemma',
					})),
				],
				seen = new Set();
			for (let i = 0; i < queue.length; i++) {
				const item = queue[i],
					k = item.word.normalize('NFC');
				if (seen.has(k)) continue;
				seen.add(k);
				const row = dictionary.get(k);
				if (!row) continue;
				g.dictionary.push({ ...item, row });
				for (const e of row.entries)
					if (e.partOfSpeech && e.senses.some((s) => s.kind === 'LEXICAL_GLOSS'))
						vocabularyTargets.add(JSON.stringify([key(e.word), e.partOfSpeech]));
				for (const e of row.entries)
					for (const s of e.senses)
						for (const ref of s.references)
							if (ref.lookupAllowed)
								queue.push({ word: ref.word, relation: `${ref.kind} reference from ${row.word}` });
			}
			g.englishProxies = (data.vocabularyEvidence?.englishFallback?.entries || []).filter((e) =>
				vocabularyTargets.has(JSON.stringify([e.lemma, e.partOfSpeech])),
			);
			g.vocabulary = (data.vocabularyEvidence?.entries || []).filter((e) =>
				vocabularyTargets.has(JSON.stringify([e.lemma, e.partOfSpeech])),
			);
			// Search linguistic content only: IDs, field names, URLs and status labels are not words.
			const values = (value) =>
				typeof value === 'string'
					? [value]
					: value && typeof value === 'object'
						? Object.values(value).flatMap(values)
						: [];
			const content = [
				...g.surfaces,
				...g.morphology.flatMap((m) => [
					...m.lemmas,
					...m.sources.flatMap((source) =>
						(source.analyses || []).flatMap((a) => values(a.components)),
					),
				]),
				...g.dictionary.flatMap(({ row }) =>
					row.entries.flatMap((entry) => [
						entry.word,
						entry.partOfSpeech || entry.nativePos,
						...entry.senses.flatMap((sense) => [
							...sense.englishGlosses,
							...sense.tags,
							...sense.rawTags,
							...sense.topics,
							...sense.references.map((ref) => ref.word),
						]),
					]),
				),
			];
			g.search = new Set(terms(content.filter(Boolean).join(' ')));
		}
		return [...groups.values()];
	}
	const terms = (text) => key(text).match(/[\p{L}\p{M}\p{N}]+/gu) || [];
	function matches(group, query, scope = 'all') {
		const normalized = key(query).trim();
		if (!normalized) return true;
		if (scope === 'word') return group.key === normalized;
		const requested = terms(normalized);
		return requested.length > 0 && requested.every((term) => group.search.has(term));
	}
	function dictionarySections(entry) {
		return {
			meanings: entry.senses.filter((s) => s.kind === 'LEXICAL_GLOSS'),
			references: entry.senses.filter((s) => s.kind === 'FORM_REFERENCE'),
			forms: entry.forms.filter((f) => key(f.form) !== key(entry.word)),
		};
	}
	return { build, matches, key, dictionarySections };
});
