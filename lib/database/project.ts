import { dictionaryBatchSchema, type DictionaryBatch } from '../contracts/persistence/batch';
import type { LexicalReviewItem } from '../contracts/lexical-ai/review-input';
import type { MorphologyCandidate } from '../contracts/morphology/candidate';
import type { IdentityRecoveryInput } from '../contracts/lexical-ai/identity-input';
import type { IdentityRecoveryOutput } from '../contracts/lexical-ai/identity-output';
import type { LexicalReviewInput } from '../contracts/lexical-ai/review-input';
import type { LexicalReviewOutput } from '../contracts/lexical-ai/review-output';
import { stableId, fingerprint } from './identity';

export function projectDictionaryBatch(
	items: LexicalReviewItem[],
	morphology: MorphologyCandidate[],
	identity: Array<{ input: IdentityRecoveryInput; output: IdentityRecoveryOutput }>,
	review: Array<{ input: LexicalReviewInput; output: LexicalReviewOutput }>,
): DictionaryBatch {
	const now = new Date().toISOString();
	const evidence = new Map<string, DictionaryBatch['evidence'][number]>();
	const ev = (
		sourceName: string,
		kind: 'PROGRAMMATIC' | 'AI',
		sourceVersion: string | null = null,
		retrievedAt = now,
	) => {
		const id = stableId(['evidence', sourceName, kind, sourceVersion, 'dictionary-import-v1']);
		evidence.set(id, {
			id,
			sourceName,
			kind,
			sourceVersion,
			adapterVersion: 'dictionary-import-v1',
			retrievedAt,
			recordKey: null,
		});
		return id;
	};
	const entries: DictionaryBatch['entries'] = [];
	for (const item of items.filter((i) => i.target.kind === 'LEXICAL')) {
		const { lemma, partOfSpeech } = item.target;
		const entryId = stableId(['entry', 'es', lemma, partOfSpeech, 0]);
		const revisionId = stableId(['revision', entryId]);
		const candidates = morphology.filter(
			(c) => c.lemma === lemma && c.grammar.partOfSpeech === partOfSpeech,
		);
		const sourceId = ev('Kaikki', 'PROGRAMMATIC');
		const senses: DictionaryBatch['entries'][number]['senses'] = item.existingMeanings
			.filter((m) => m.provenance === 'SOURCE_EVIDENCE')
			.map((m, n) => ({
				id: stableId(['sense', entryId, 'source', m.meaningId]),
				entryId,
				displayOrder: n,
				state: 'ACCEPTED',
				meaningKind: 'SOURCE_GLOSS',
				lexicalProperties: {
					verbClass: { state: partOfSpeech === 'VERB' ? 'UNKNOWN' : 'NOT_APPLICABLE' },
				},
				englishTranslations: [...new Set(m.englishMeanings)],
				usage: [],
				comparisons: [],
				evidenceIds: [sourceId],
			}));
		for (const batch of review)
			for (let i = 0; i < batch.input.items.length; i++) {
				const t = batch.input.items[i].target;
				if (t.lemma !== lemma || t.partOfSpeech !== partOfSpeech) continue;
				const response = batch.output.items.find((r) => r.targetId === t.targetId);
				if (!response) continue;
				for (const sense of response.senses) {
					const englishTranslations = [...new Set(sense.englishMeanings)];
					senses.push({
						id: stableId(['sense', entryId, 'ai', englishTranslations]),
						entryId,
						displayOrder: senses.length,
						state: 'CANDIDATE',
						meaningKind: 'AI_PROPOSAL',
						lexicalProperties: {
							verbClass: { state: partOfSpeech === 'VERB' ? 'UNKNOWN' : 'NOT_APPLICABLE' },
						},
						englishTranslations,
						usage: [],
						comparisons: [],
						evidenceIds: [ev('local-lexical-review', 'AI')],
					});
				}
			}
		if (!senses.length && !candidates.length) continue;
		const forms = new Map<string, DictionaryBatch['entries'][number]['forms'][number]>();
		const analyses = new Map<string, DictionaryBatch['entries'][number]['analyses'][number]>();
		for (const c of candidates) {
			const formId = stableId(['form', 'es', c.spelling]);
			forms.set(formId, { id: formId, language: 'es', spelling: c.spelling });
			const id = stableId(['analysis', entryId, formId, c.grammar]);
			analyses.set(id, {
				id,
				entryId,
				formId,
				revisionId,
				grammar: c.grammar,
				varietyIds: [],
				evidenceIds: c.evidence.map((e) =>
					ev(e.sourceName, e.kind, e.sourceVersion, e.retrievedAt),
				),
			});
		}
		const rows = [...analyses.values()];
		const accepted = senses.some((s) => s.state === 'ACCEPTED') || candidates.length > 0;
		entries.push({
			identity: {
				id: entryId,
				language: 'es',
				lemma,
				partOfSpeech,
				homographIndex: 0,
				state: accepted ? 'ACCEPTED' : 'CANDIDATE',
			},
			morphology: rows.length
				? {
						id: revisionId,
						entryId,
						coverage: 'PARTIAL',
						importedAnalysisCount: rows.length,
						schemaVersion: 'lexical-v1',
						importedAt: now,
						evidenceIds: [...new Set(rows.flatMap((a) => a.evidenceIds))],
					}
				: null,
			senses,
			forms: [...forms.values()],
			analyses: rows,
			variants: [],
			formations: [],
			enrichment: ['MORPHOLOGY', 'MEANINGS', 'USAGE', 'ENGLISH_COMPARISONS'].map((stage) => ({
				stage: stage as 'MORPHOLOGY' | 'MEANINGS' | 'USAGE' | 'ENGLISH_COMPARISONS',
				state: 'PENDING',
				completedAt: null,
				evidenceIds: [],
			})),
		});
	}
	const proposals: DictionaryBatch['proposals'] = [];
	for (const batch of identity)
		for (const input of batch.input.items) {
			const output = batch.output.items.find((i) => i.itemId === input.itemId);
			const contextKey = fingerprint(
				input.contexts.map((c) => ({
					text: c.text,
					spans: c.occurrences.map((o) => [o.start, o.end]),
				})),
			);
			for (const c of output?.candidates ?? [])
				proposals.push({
					id: stableId([
						'proposal',
						input.writtenForm,
						c.standardForm,
						c.lemma,
						c.partOfSpeech,
						c.kind,
						contextKey,
					]),
					spelling: input.writtenForm,
					standardForm: c.standardForm,
					lemma: c.lemma,
					partOfSpeech: c.partOfSpeech,
					lexicalKind: c.kind,
					nameKind: c.nameKind,
					relation: c.relation,
					state: 'CANDIDATE',
					contextKey,
					sourceName: 'contextual-identity-recovery',
				});
		}
	return dictionaryBatchSchema.parse({ entries, evidence: [...evidence.values()], proposals });
}
