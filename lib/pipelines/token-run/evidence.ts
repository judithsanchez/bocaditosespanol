import type { DictionaryEvidence } from '../../contracts/providers/kaikki/report';
import { sourceMeanings } from '../../linguistics/reference-meanings';
import type { LexicalReviewItem } from '../../contracts/lexical-ai/review-input';
/** A later failed request cannot erase previously obtained evidence. */
export function mergeEvidence(
	a: DictionaryEvidence | null,
	b: DictionaryEvidence,
): DictionaryEvidence {
	if (!a) return b;
	const lookups = new Map(a.lookups.map((l) => [l.word, l]));
	const rank = { FOUND: 5, PARTIAL: 4, NOT_FOUND: 3, FAILED: 2, SKIPPED: 1 };
	for (const l of b.lookups) {
		const old = lookups.get(l.word);
		if (!old || rank[l.state] >= rank[old.state]) lookups.set(l.word, l);
	}
	const seedWords = [...new Set([...a.seedWords, ...b.seedWords])];
	const rows = [...lookups.values()];
	return {
		...b,
		seedWords,
		lookups: rows,
		unqueriedSeedWords: seedWords.filter((w) => !lookups.has(w)),
		relations: [...a.relations, ...b.relations].filter(
			(r, i, all) => all.findIndex((x) => JSON.stringify(x) === JSON.stringify(r)) === i,
		),
		stats: {
			...b.stats,
			found: rows.filter((l) => l.state === 'FOUND').length,
			partial: rows.filter((l) => l.state === 'PARTIAL').length,
			notFound: rows.filter((l) => l.state === 'NOT_FOUND').length,
			failed: rows.filter((l) => l.state === 'FAILED').length,
			skipped: rows.filter((l) => l.state === 'SKIPPED').length,
			entries: rows.reduce((n, l) => n + l.entries.length, 0),
		},
	};
}
/** Resolve explicit verb-form links to infinitives; preserve sense ownership. */
export function canonicalReviewItems(
	items: LexicalReviewItem[],
	evidence: DictionaryEvidence,
): LexicalReviewItem[] {
	const canonical: LexicalReviewItem[] = items.map((item) => {
		if (item.target.partOfSpeech !== 'VERB' || /(?:ar|er|ir|ír)(?:se)?$/u.test(item.target.lemma))
			return item;
		const entries =
			evidence.lookups
				.find((l) => l.word === item.target.lemma)
				?.entries.filter((e) => e.partOfSpeech === 'VERB') ?? [];
		const refs = [
			...new Set(
				entries.flatMap((e) =>
					e.senses.flatMap((s) =>
						s.references
							.filter((r) => r.kind === 'FORM_OF' && /(?:ar|er|ir|ír)(?:se)?$/u.test(r.word))
							.map((r) => r.word),
					),
				),
			),
		];
		if (refs.length !== 1) return item;
		const lookup = evidence.lookups.find((l) => l.word === refs[0]);
		return {
			...item,
			target: { ...item.target, lemma: refs[0] },
			knownVariants: [...new Set([...item.knownVariants, item.target.lemma])],
			evidenceStatus:
				lookup?.state === 'FOUND'
					? 'AVAILABLE'
					: lookup?.state === 'NOT_FOUND'
						? 'NOT_FOUND'
						: 'UNAVAILABLE',
			existingMeanings: (lookup?.entries ?? [])
				.filter((e) => e.partOfSpeech === 'VERB')
				.flatMap((e) =>
					e.senses
						.filter((s) => sourceMeanings(s, 'VERB').length)
						.map((s) => ({
							meaningId: s.key,
							englishMeanings: sourceMeanings(s, 'VERB'),
							registers: [],
							sourceLabels: s.tags,
							regions: [],
							provenance: 'SOURCE_EVIDENCE' as const,
						})),
				),
		};
	});
	const unique = new Map<string, LexicalReviewItem>();
	for (const item of canonical) {
		const k = JSON.stringify([
			item.target.lemma,
			item.target.partOfSpeech,
			item.target.kind,
			item.target.nameKind,
		]);
		const old = unique.get(k);
		if (!old) {
			unique.set(k, item);
			continue;
		}
		unique.set(k, {
			...old,
			knownVariants: [...new Set([...old.knownVariants, ...item.knownVariants])],
			existingMeanings: [
				...new Map(
					[...old.existingMeanings, ...item.existingMeanings].map((m) => [m.meaningId, m]),
				).values(),
			],
			evidenceStatus: old.existingMeanings.length ? old.evidenceStatus : item.evidenceStatus,
		});
	}
	return [...unique.values()];
}
