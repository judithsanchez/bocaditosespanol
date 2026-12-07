import type { ClarificationReport } from '../../contracts/clarification/report';
import type { ClarificationForm } from '../../contracts/clarification/form';
import {
	activityAnalysisInputSchema,
	type ActivityAnalysisInput,
} from '../../contracts/activity/analysis-input';
import { type ActivityAnalysisResult } from '../../contracts/activity/analysis-result';
import { batchLimitsSchema } from '../../contracts/activity/batch-limits';
import { validateActivityResult } from '../../contracts/activity/validate-activity-result';
import { type DictionaryWrite } from '../../contracts/dictionary/write';
import { type Grammar } from '../../contracts/grammar/grammar';
import { DictionaryIndex, type DictionaryWork } from './DictionaryIndex';
import { parse, requireCondition, SongProcessingError } from './errors';
import type { PreparedSource } from './source';

export interface AnalysisWork {
	reconciledForms: ClarificationForm[];
	input: ActivityAnalysisInput;
	// Full snapshots are for local validation. Do not send paradigms/evidence wholesale to AI.
	dictionary: DictionaryWrite[];
	// Translation/insight sentences plus only occurrences that need contextual help.
	contextInput: ActivityAnalysisInput;
	contextCandidates: Array<{
		analysisId: string;
		entryId: string;
		lemma: string;
		grammar: Grammar;
	}>;
	localInterpretations: ActivityAnalysisResult['interpretations'];
	contextualOccurrenceIds: string[];
	displayOnlyOccurrenceIds: string[];
	lexical: DictionaryWork[];
	morphologyEntryIds: string[];
	unresolvedForms: Array<{ surface: string; occurrenceIds: string[] }>;
}

export function planAnalysis(
	source: PreparedSource,
	dictionary: DictionaryIndex,
	requestId: string,
	songId: string,
	sentenceIds: string[],
	clarification?: ClarificationReport,
): AnalysisWork {
	const selected = new Set(sentenceIds);
	requireCondition(
		selected.size === sentenceIds.length &&
			sentenceIds.length > 0 &&
			sentenceIds.every((id) => source.sentences.some((s) => s.sentenceId === id)),
		'INVALID_INPUT',
	);
	const occurrences = source.occurrences.filter((o) => selected.has(o.sentenceId));
	const planned = dictionary.plan(occurrences);
	const selectedOccurrences = new Set(occurrences.map((o) => o.occurrenceId));
	const reconciledForms = (clarification?.forms ?? [])
		.map((f) => ({
			...f,
			occurrenceIds: f.occurrenceIds.filter((id) => selectedOccurrences.has(id)),
		}))
		.filter((f) => f.occurrenceIds.length);
	const evidenceByOccurrence = new Map(
		reconciledForms.flatMap((f) => f.occurrenceIds.map((id) => [id, f] as const)),
	);
	const input = parse(activityAnalysisInputSchema, {
		requestId,
		songId,
		sentences: source.sentences
			.filter((s) => selected.has(s.sentenceId))
			.map((s) => ({ sentenceId: s.sentenceId, content: s.content })),
		occurrences: occurrences.map((o) => ({
			occurrenceId: o.occurrenceId,
			sentenceId: o.sentenceId,
			surface: o.surface,
			start: o.start,
			end: o.end,
			candidateAnalysisIds: dictionary.lookupOccurrence(o).analysisIds,
		})),
	});
	const displayOnlyOccurrenceIds = occurrences
		.filter((o) => o.displayOnlyReason)
		.map((o) => o.occurrenceId);
	const displayOnly = new Set(displayOnlyOccurrenceIds);
	const contextualOccurrenceIds = occurrences
		.filter((o) => {
			if (o.displayOnlyReason) return false;
			const evidence = evidenceByOccurrence.get(o.occurrenceId);
			if (evidence)
				return evidence.reasons.some((r) =>
					[
						'MISSING_REQUIRED',
						'CONTEXT_SELECTION',
						'EVIDENCE_DISAGREEMENT',
						'MARKED_FORM',
						'UNMAPPED_ANALYSIS',
					].includes(r),
				);
			const match = dictionary.lookupOccurrence(o);
			return match.entryIds.length !== 1 || match.analysisIds.length > 1;
		})
		.map((o) => o.occurrenceId);
	const contextual = new Set(contextualOccurrenceIds);
	const contextInput = {
		...input,
		occurrences: input.occurrences.filter((o) => contextual.has(o.occurrenceId)),
	};
	const candidateIds = new Set(contextInput.occurrences.flatMap((o) => o.candidateAnalysisIds));
	const contextCandidates = planned.dictionary.flatMap((d) =>
		d.analyses
			.filter((a) => candidateIds.has(a.id))
			.map((a) => ({
				analysisId: a.id,
				entryId: d.identity.id,
				lemma: d.identity.lemma,
				grammar: a.grammar,
			})),
	);
	const localInterpretations: ActivityAnalysisResult['interpretations'] = input.occurrences
		.filter((o) => !contextual.has(o.occurrenceId))
		.map((o) => ({
			occurrenceId: o.occurrenceId,
			state: displayOnly.has(o.occurrenceId)
				? 'UNSUPPORTED'
				: o.candidateAnalysisIds.length === 1
					? 'RESOLVED'
					: 'UNRESOLVED',
			selectedAnalysisId: o.candidateAnalysisIds[0] ?? null,
			selectedProposalId: null,
			role: { state: 'UNKNOWN' },
			reflexive: { state: 'UNKNOWN' },
			reciprocal: { state: 'UNKNOWN' },
		}));
	return {
		reconciledForms,
		input,
		contextInput,
		contextCandidates,
		localInterpretations,
		displayOnlyOccurrenceIds,
		dictionary: planned.dictionary,
		lexical: planned.lexical,
		morphologyEntryIds: planned.morphology,
		unresolvedForms: clarification
			? reconciledForms
					.filter((f) => f.reasons.includes('MISSING_REQUIRED'))
					.map((f) => ({ surface: f.form, occurrenceIds: f.occurrenceIds }))
			: planned.unresolved,
		contextualOccurrenceIds,
	};
}

export function mergeLessonAnalysis(work: AnalysisWork, output: unknown): ActivityAnalysisResult {
	try {
		const result = validateActivityResult(work.contextInput, output);
		return validateActivityResult(work.input, {
			...result,
			interpretations: [...work.localInterpretations, ...result.interpretations],
		});
	} catch {
		throw new SongProcessingError('INVALID_ANALYSIS');
	}
}

/** Bound output size deterministically; provider token budgeting remains adapter work. */
export function batchLessonWork(work: AnalysisWork, limitsInput: unknown): AnalysisWork[] {
	const limits = parse(batchLimitsSchema, limitsInput, 'INVALID_POLICY');
	const groups: (typeof work.input.sentences)[] = [];
	let current: typeof work.input.sentences = [],
		characters = 0;
	for (const sentence of work.input.sentences) {
		requireCondition(sentence.content.length <= limits.maxCharacters, 'INVALID_POLICY');
		if (
			current.length &&
			(current.length >= limits.maxSentences ||
				characters + sentence.content.length > limits.maxCharacters)
		) {
			groups.push(current);
			current = [];
			characters = 0;
		}
		current.push(sentence);
		characters += sentence.content.length;
	}
	if (current.length) groups.push(current);
	const index = new DictionaryIndex(work.dictionary, 'batch-v1');
	return groups.map((sentences) => {
		const ids = new Set(sentences.map((s) => s.sentenceId));
		const occurrences = work.input.occurrences.filter((o) => ids.has(o.sentenceId));
		const occurrenceIds = new Set(occurrences.map((o) => o.occurrenceId));
		const entryIds = new Set(
			occurrences
				.filter((o) => !work.displayOnlyOccurrenceIds.includes(o.occurrenceId))
				.flatMap((o) => index.lookup(o.surface).entryIds),
		);
		const contextOccurrences = work.contextInput.occurrences.filter((o) =>
			occurrenceIds.has(o.occurrenceId),
		);
		const candidateIds = new Set(contextOccurrences.flatMap((o) => o.candidateAnalysisIds));
		return {
			...work,
			reconciledForms: work.reconciledForms
				.map((f) => ({
					...f,
					occurrenceIds: f.occurrenceIds.filter((id) => occurrenceIds.has(id)),
				}))
				.filter((f) => f.occurrenceIds.length),
			input: { ...work.input, sentences, occurrences },
			dictionary: index.snapshot(entryIds),
			contextInput: { ...work.contextInput, sentences, occurrences: contextOccurrences },
			contextCandidates: work.contextCandidates.filter((c) => candidateIds.has(c.analysisId)),
			localInterpretations: work.localInterpretations.filter((o) =>
				occurrenceIds.has(o.occurrenceId),
			),
			// Lexical/morphology work has its own deduplicated plan, never repeated per sentence batch.
			lexical: [],
			morphologyEntryIds: [],
			contextualOccurrenceIds: work.contextualOccurrenceIds.filter((id) => occurrenceIds.has(id)),
			displayOnlyOccurrenceIds: work.displayOnlyOccurrenceIds.filter((id) => occurrenceIds.has(id)),
			unresolvedForms: work.unresolvedForms
				.map((f) => ({
					...f,
					occurrenceIds: f.occurrenceIds.filter((id) => occurrenceIds.has(id)),
				}))
				.filter((f) => f.occurrenceIds.length),
		};
	});
}
