import { clarificationReportSchema } from '../../contracts/clarification/report';
import type { ClarificationForm } from '../../contracts/clarification/form';
import type { MorphologyReport } from '../../contracts/morphology/report';
import type { DictionaryEvidence } from '../../contracts/providers/kaikki/report';
import type { PreparedSource } from './source';
import type { DictionaryIndex } from './DictionaryIndex';
import { lexicalKey } from '../../contracts/shared/lexical-key';

/** Reconcile transient evidence, never manufacture accepted dictionary IDs. */
export function reconcileClarification(
	source: PreparedSource,
	dictionary: DictionaryIndex,
	morphology: MorphologyReport | null,
	evidence: DictionaryEvidence | null,
) {
	const groups = new Map<string, string[]>();
	for (const o of source.occurrences) {
		if (o.displayOnlyReason) continue;
		const key = lexicalKey(o.surface);
		groups.set(key, [...(groups.get(key) ?? []), o.occurrenceId]);
	}
	const lookups = new Map(evidence?.lookups.map((l) => [lexicalKey(l.word), l]));
	const forms: ClarificationForm[] = [];
	for (const [form, occurrenceIds] of groups) {
		const m = morphology?.forms.find((f) => f.form === form);
		const candidates = new Map<string, ClarificationForm['candidates'][number]>();
		const decompositions: ClarificationForm['decompositions'] = [];
		const readings: Array<{ identity: string; fields: Record<string, string>; tool: string }> = [];
		const add = (
			lemma: string,
			pos: ClarificationForm['candidates'][number]['partOfSpeech'],
			origin: ClarificationForm['candidates'][number]['sources'][number],
			meanings: string[] = [],
		) => {
			const key = JSON.stringify([lexicalKey(lemma), pos]);
			const row = candidates.get(key) ?? {
				lemma: lexicalKey(lemma),
				partOfSpeech: pos,
				englishMeanings: [],
				sources: [],
			};
			row.sources = [...new Set([...row.sources, origin])];
			row.englishMeanings = [...new Set([...row.englishMeanings, ...meanings])];
			candidates.set(key, row);
			return key;
		};
		for (const entry of dictionary.snapshot(dictionary.lookup(form).entryIds)) {
			const identity = add(
				entry.identity.lemma,
				entry.identity.partOfSpeech,
				'DICTIONARY',
				entry.senses.flatMap((s) => s.englishTranslations),
			);
			for (const a of entry.analyses.filter((a) =>
				dictionary.lookup(form).analysisIds.includes(a.id),
			))
				readings.push({ identity, fields: known(a.grammar), tool: 'DICTIONARY' });
		}
		for (const tool of m?.sources ?? [])
			for (const a of tool.analyses) {
				// Preserve composed readings without borrowing component meanings for the whole form.
				const composed =
					a.components.length > 1 ||
					a.components.some(
						(c) => c.grammar.partOfSpeech === 'VERB' && c.grammar.attachedPronouns.length,
					);
				if (composed) {
					if (a.components.length && a.components.every((c) => !c.unmappedTags.length)) {
						decompositions.push({
							source: tool.tool,
							components: a.components.map((c) => ({
								lemma: lexicalKey(c.lemma),
								grammar: c.grammar,
								englishMeanings: [
									...new Set([
										...dictionary
											.snapshot(dictionary.lookup(c.lemma).entryIds)
											.filter(
												(e) =>
													lexicalKey(e.identity.lemma) === lexicalKey(c.lemma) &&
													e.identity.partOfSpeech === c.grammar.partOfSpeech,
											)
											.flatMap((e) => e.senses.flatMap((s) => s.englishTranslations)),
										...(lookups.get(lexicalKey(c.lemma))?.entries ?? [])
											.filter(
												(e) =>
													lexicalKey(e.word) === lexicalKey(c.lemma) &&
													e.partOfSpeech === c.grammar.partOfSpeech,
											)
											.flatMap((e) =>
												e.senses
													.filter((s) => s.kind === 'LEXICAL_GLOSS')
													.flatMap((s) => s.englishGlosses),
											),
									]),
								],
							})),
						});
					}
					continue;
				}
				const c = a.components[0];
				if (c.grammar.partOfSpeech === 'VERB' && c.grammar.attachedPronouns.length) continue;
				const identity = add(c.lemma, c.grammar.partOfSpeech, tool.tool);
				readings.push({ identity, fields: known(c.grammar), tool: tool.tool });
			}
		const direct = lookups.get(form);
		for (const e of direct?.entries ?? []) {
			if (lexicalKey(e.word) !== form || !e.partOfSpeech) continue;
			const meanings = e.senses
				.filter((s) => s.kind === 'LEXICAL_GLOSS')
				.flatMap((s) => s.englishGlosses);
			if (meanings.length) add(form, e.partOfSpeech, 'KAIKKI', meanings);
		}
		// Attach lexical glosses only to the matching lemma and POS, not every meaning of a surface.
		for (const c of candidates.values())
			for (const e of lookups.get(c.lemma)?.entries ?? []) {
				if (lexicalKey(e.word) !== c.lemma || e.partOfSpeech !== c.partOfSpeech) continue;
				const meanings = e.senses
					.filter((s) => s.kind === 'LEXICAL_GLOSS')
					.flatMap((s) => s.englishGlosses);
				if (meanings.length) add(c.lemma, c.partOfSpeech, 'KAIKKI', meanings);
			}
		const rows = [...candidates.values()];
		const targets = [
			...new Set([
				form,
				...rows.map((c) => c.lemma),
				...decompositions.flatMap((d) => d.components.map((c) => c.lemma)),
			]),
		];
		const failedSources = [
			...(m?.sources.filter((s) => s.state === 'FAILED').map((s) => s.tool) ?? []),
			...targets.filter((t) => lookups.get(t)?.state === 'FAILED').map((t) => 'KAIKKI:' + t),
		];
		const missing: ClarificationForm['missing'] = [];
		const hasIdentity = rows.length > 0 || decompositions.length > 0;
		if (!hasIdentity) missing.push('PART_OF_SPEECH');
		if (
			!hasIdentity ||
			rows.some((c) => !c.englishMeanings.length) ||
			decompositions.some((d) => d.components.some((c) => !c.englishMeanings.length))
		)
			missing.push('ENGLISH_MEANING');
		const unchecked =
			!m ||
			!evidence ||
			targets.some(
				(t) => !lookups.has(t) || ['SKIPPED', 'PARTIAL'].includes(lookups.get(t)!.state),
			);
		const marked = m?.state === 'REVIEW_MARKED_FORM';
		const unmapped = !!m?.sources.some(
			(s) =>
				s.unmappedAnalyses.length ||
				s.analyses.some(
					(a) => !a.components.length || a.components.some((c) => c.unmappedTags.length),
				),
		);

		const incompatible = (a: (typeof readings)[number], b: (typeof readings)[number]) =>
			a.identity === b.identity &&
			Object.keys(a.fields).some((k) => k in b.fields && a.fields[k] !== b.fields[k]);
		const ambiguity =
			rows.length > 1 ||
			decompositions.length > 1 ||
			(rows.length > 0 && decompositions.length > 0) ||
			readings.some((a, i) => readings.slice(i + 1).some((b) => incompatible(a, b)));
		// Potential disagreement only when two tools have disjoint known readings for the same identity.
		const disagreement = readings.some((a) => {
			const others = readings.filter((b) => b.identity === a.identity && b.tool !== a.tool);
			return others.length > 0 && others.every((b) => incompatible(a, b));
		});
		const reasons: ClarificationForm['reasons'] = [];
		if (missing.length && !failedSources.length && !unchecked && !marked && !unmapped)
			reasons.push('MISSING_REQUIRED');
		if (ambiguity) reasons.push('CONTEXT_SELECTION');
		if (disagreement) reasons.push('EVIDENCE_DISAGREEMENT');
		if (marked) reasons.push('MARKED_FORM');
		if (unmapped) reasons.push('UNMAPPED_ANALYSIS');
		if (failedSources.length) reasons.push('PROVIDER_RETRY');
		if (unchecked) reasons.push('NOT_CHECKED');
		forms.push({
			form,
			occurrenceIds,
			candidates: rows,
			decompositions,
			minimumReady: !missing.length,
			missing,
			reasons,
			failedSources,
		});
	}
	const has = (f: ClarificationForm, r: ClarificationForm['reasons'][number]) =>
		f.reasons.includes(r);
	return clarificationReportSchema.parse({
		version: 'clarification-v1',
		coverage: 'PARTIAL_SOURCE_EVIDENCE',
		forms,
		counts: {
			eligibleForms: forms.length,
			eligibleOccurrences: forms.reduce((n, f) => n + f.occurrenceIds.length, 0),
			excludedOccurrences: source.occurrences.filter((o) => o.displayOnlyReason).length,
			minimumReadyForms: forms.filter((f) => f.minimumReady).length,
			missingRequiredForms: forms.filter((f) => has(f, 'MISSING_REQUIRED')).length,
			contextualOccurrences: forms
				.filter((f) => has(f, 'CONTEXT_SELECTION'))
				.reduce((n, f) => n + f.occurrenceIds.length, 0),
			reviewForms: forms.filter((f) =>
				f.reasons.some((r) =>
					['EVIDENCE_DISAGREEMENT', 'MARKED_FORM', 'UNMAPPED_ANALYSIS'].includes(r),
				),
			).length,
			retryForms: forms.filter((f) => has(f, 'PROVIDER_RETRY')).length,
			uncheckedForms: forms.filter((f) => has(f, 'NOT_CHECKED')).length,
		},
	});
}
function known(grammar: object): Record<string, string> {
	const fields: Record<string, string> = {};
	for (const [key, value] of Object.entries(grammar)) {
		if (value && typeof value === 'object' && 'state' in value && value.state === 'KNOWN')
			fields[key] = JSON.stringify(value.value);
	}
	return fields;
}
