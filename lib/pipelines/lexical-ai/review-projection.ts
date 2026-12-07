import { sourceMeanings } from '../../linguistics/reference-meanings';
import type { VocabularyReport } from '../../contracts/vocabulary/report';
import type { ClarificationReport } from '../../contracts/clarification/report';
import type { DictionaryEvidence } from '../../contracts/providers/kaikki/report';
import type { LexicalReviewItem } from '../../contracts/lexical-ai/review-input';
import { lexicalReviewItemSchema } from '../../contracts/lexical-ai/review-input';
import type { IdentityRecoveryInput } from '../../contracts/lexical-ai/identity-input';
import type { IdentityRecoveryOutput } from '../../contracts/lexical-ai/identity-output';
/** Only lexical meanings/usage enter the AI input. Paradigms, occurrence IDs and song text never do. */
export function projectReviewItems(
	report: ClarificationReport,
	evidence: DictionaryEvidence | null,
	recovery: Array<{ input: IdentityRecoveryInput; output: IdentityRecoveryOutput }> = [],
	vocabulary: VocabularyReport | null = null,
): LexicalReviewItem[] {
	const targets = new Map<string, LexicalReviewItem>();
	const add = (
		lemma: string,
		pos: LexicalReviewItem['target']['partOfSpeech'],
		kind: LexicalReviewItem['target']['kind'],
		nameKind: LexicalReviewItem['target']['nameKind'],
		variant?: string,
	) => {
		const key = JSON.stringify([lemma, pos, kind, nameKind]);
		const existing = targets.get(key);
		if (existing) {
			if (variant && !existing.knownVariants.includes(variant))
				existing.knownVariants.push(variant);
			return;
		}
		const lookup = evidence?.lookups.find((l) => l.word === lemma);
		const entries = (lookup?.entries ?? []).filter(
			(e) =>
				e.word === lemma &&
				e.partOfSpeech === pos &&
				(kind === 'PROPER_NAME' ? e.nativePos === 'name' : e.nativePos !== 'name'),
		);
		const means = entries.flatMap((e) =>
			e.senses
				.filter((s) => sourceMeanings(s, pos).length > 0)
				.map((s) => ({
					meaningId: s.key,
					englishMeanings: sourceMeanings(s, pos),
					registers: [],
					sourceLabels: [...s.tags, ...s.rawTags],
					regions: [],
					provenance: 'SOURCE_EVIDENCE' as const,
				})),
		);
		targets.set(
			key,
			lexicalReviewItemSchema.parse({
				target: {
					targetId: `lexeme-${targets.size + 1}`,
					lemma,
					partOfSpeech: pos,
					kind,
					nameKind,
				},
				status: 'NEW',
				frequencyEvidence: {
					spanishState:
						kind === 'PROPER_NAME'
							? 'NOT_CHECKED'
							: vocabulary?.entries.find((e) => e.lemma === lemma && e.partOfSpeech === pos)
										?.state === 'SOURCE_UNAVAILABLE'
								? 'UNAVAILABLE'
								: (vocabulary?.entries.find((e) => e.lemma === lemma && e.partOfSpeech === pos)
										?.state ?? 'NOT_CHECKED'),
					spanish:
						kind === 'PROPER_NAME'
							? []
							: (
									vocabulary?.entries.find((e) => e.lemma === lemma && e.partOfSpeech === pos)
										?.rows ?? []
								).map((r) => ({
									source: 'ELELEX',
									sourceRow: r.sourceRow,
									total: r.distribution.total,
								})),
					englishProxy:
						kind === 'PROPER_NAME'
							? []
							: (
									vocabulary?.englishFallback?.entries.find(
										(e) => e.lemma === lemma && e.partOfSpeech === pos,
									)?.candidates ?? []
								).map((r) => ({
									source: 'EFLLEX',
									englishLemma: r.englishLemma,
									sourceRow: r.sourceRow,
									total: r.distribution.total,
								})),
				},
				existingMeanings: means,
				knownVariants: variant ? [variant] : [],
				evidenceStatus:
					lookup?.state === 'FOUND'
						? 'AVAILABLE'
						: lookup?.state === 'NOT_FOUND'
							? 'NOT_FOUND'
							: lookup?.state === 'PARTIAL'
								? 'PARTIAL'
								: 'UNAVAILABLE',
			}),
		);
	};
	for (const form of report.forms)
		for (const c of [
			...form.candidates,
			...form.decompositions.flatMap((d) =>
				d.components.map((c) => ({ lemma: c.lemma, partOfSpeech: c.grammar.partOfSpeech })),
			),
		]) {
			const entries =
				evidence?.lookups
					.find((l) => l.word === c.lemma)
					?.entries.filter((e) => e.partOfSpeech === c.partOfSpeech) ?? [];
			const isRecoveredName = recovery.some((r) =>
				r.output.items.some((i) =>
					i.candidates.some(
						(p) =>
							p.lemma === c.lemma && p.partOfSpeech === c.partOfSpeech && p.kind === 'PROPER_NAME',
					),
				),
			);
			const commonEvidence = entries.some(
				(e) => e.nativePos !== 'name' && e.senses.some((s) => s.kind === 'LEXICAL_GLOSS'),
			);
			const nameEvidence = entries.some((e) => e.nativePos === 'name');
			if (commonEvidence || (!isRecoveredName && !nameEvidence))
				add(c.lemma, c.partOfSpeech, 'LEXICAL', null);
			if (nameEvidence) add(c.lemma, c.partOfSpeech, 'PROPER_NAME', 'UNKNOWN');
		}
	for (const lookup of evidence?.lookups ?? [])
		for (const entry of lookup.entries) {
			if (!entry.partOfSpeech || !entry.senses.some((s) => s.kind === 'LEXICAL_GLOSS')) continue;
			// Only requested/discovered lemmas/forms, not unrelated dictionary cross-reference targets.
			if (
				!report.forms.some(
					(f) => f.form === entry.word || f.candidates.some((c) => c.lemma === entry.word),
				)
			)
				continue;
			add(
				entry.word,
				entry.partOfSpeech,
				entry.nativePos === 'name' ? 'PROPER_NAME' : 'LEXICAL',
				entry.nativePos === 'name' ? 'UNKNOWN' : null,
			);
		}
	for (const batch of recovery)
		for (const row of batch.output.items)
			for (const c of row.candidates)
				add(
					c.lemma,
					c.partOfSpeech,
					c.kind,
					c.nameKind,
					batch.input.items.find((i) => i.itemId === row.itemId)?.writtenForm,
				);
	return [...targets.values()];
}
