import {
	activityAnalysisInputSchema,
	type ActivityAnalysisInput,
} from '../../contracts/activity/analysis-input';
import { type ActivityAnalysisResult } from '../../contracts/activity/analysis-result';
import { validateActivityResult } from '../../contracts/activity/validate-activity-result';
import { parse, requireCondition, SongProcessingError } from './errors';

/** Caller-owned, memory-only batch progress. Failed batches never erase valid ones. */
export class LessonAnalysisAccumulator {
	private readonly input: ActivityAnalysisInput;
	private readonly results = new Map<string, ActivityAnalysisResult>();
	constructor(input: unknown) {
		this.input = parse(activityAnalysisInputSchema, input);
	}
	clear(): void {
		this.results.clear();
	}
	remainingInput(): ActivityAnalysisInput | null {
		if (this.complete) return null;
		const sentences = this.input.sentences.filter((s) => !this.results.has(s.sentenceId));
		const ids = new Set(sentences.map((s) => s.sentenceId));
		return structuredClone({
			...this.input,
			sentences,
			occurrences: this.input.occurrences.filter((o) => ids.has(o.sentenceId)),
		});
	}
	get complete(): boolean {
		return this.results.size === this.input.sentences.length;
	}
	accept(batchInput: unknown, output: unknown): void {
		const batch = parse(activityAnalysisInputSchema, batchInput);
		const expectedIds = new Set(batch.sentences.map((s) => s.sentenceId));
		const expected = {
			...this.input,
			sentences: this.input.sentences.filter((s) => expectedIds.has(s.sentenceId)),
			occurrences: this.input.occurrences.filter((o) => expectedIds.has(o.sentenceId)),
		};
		// Compare field values, not caller object property order.
		requireCondition(
			batch.requestId === this.input.requestId &&
				batch.songId === this.input.songId &&
				batch.sentences.length === expected.sentences.length &&
				batch.occurrences.length === expected.occurrences.length &&
				batch.sentences.every(
					(s, i) =>
						s.sentenceId === expected.sentences[i].sentenceId &&
						s.content === expected.sentences[i].content,
				) &&
				batch.occurrences.every(
					(o, i) => JSON.stringify(o) === JSON.stringify(expected.occurrences[i]),
				),
			'INVALID_INPUT',
		);
		requireCondition(
			batch.sentences.every((s) => !this.results.has(s.sentenceId)),
			'INVALID_ANALYSIS',
		);
		let result: ActivityAnalysisResult;
		try {
			result = validateActivityResult(batch, output);
		} catch {
			throw new SongProcessingError('INVALID_ANALYSIS');
		}
		const existingProposals = new Set(
			[...this.results.values()].flatMap((r) => r.proposals.map((p) => p.proposalId)),
		);
		requireCondition(
			result.proposals.every((p) => !existingProposals.has(p.proposalId)),
			'INVALID_ANALYSIS',
		);
		for (const sentence of result.sentences) {
			const occurrenceIds = new Set(
				batch.occurrences
					.filter((o) => o.sentenceId === sentence.sentenceId)
					.map((o) => o.occurrenceId),
			);
			this.results.set(sentence.sentenceId, {
				requestId: result.requestId,
				sentences: [sentence],
				interpretations: result.interpretations.filter((o) => occurrenceIds.has(o.occurrenceId)),
				proposals: result.proposals.filter((p) => occurrenceIds.has(p.occurrenceId)),
			});
		}
	}
	result(): ActivityAnalysisResult {
		requireCondition(this.complete, 'INVALID_ANALYSIS');
		const rows = this.input.sentences.map((s) => this.results.get(s.sentenceId)!);
		try {
			return validateActivityResult(this.input, {
				requestId: this.input.requestId,
				sentences: rows.flatMap((r) => r.sentences),
				interpretations: rows.flatMap((r) => r.interpretations),
				proposals: rows.flatMap((r) => r.proposals),
			});
		} catch {
			throw new SongProcessingError('INVALID_ANALYSIS');
		}
	}
}
