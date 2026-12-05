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
			(e) => e.word === lemma && e.partOfSpeech === pos,
		);
		const means = entries.flatMap((e) =>
			e.senses
				.filter((s) => s.kind === 'LEXICAL_GLOSS')
				.map((s) => ({
					meaningId: s.key,
					englishMeanings: s.englishGlosses,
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
			const name = recovery
				.flatMap((r) => r.output.items)
				.flatMap((i) => i.candidates)
				.find(
					(p) =>
						p.lemma === c.lemma && p.partOfSpeech === c.partOfSpeech && p.kind === 'PROPER_NAME',
				);
			add(c.lemma, c.partOfSpeech, name ? 'PROPER_NAME' : 'LEXICAL', name?.nameKind ?? null);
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
