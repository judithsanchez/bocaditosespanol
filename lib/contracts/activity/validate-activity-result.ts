import { activityAnalysisInputSchema } from './analysis-input';
import { ActivityAnalysisResult, activityAnalysisResultSchema } from './analysis-result';
// Response IDs must belong to this exact request. Parsing shape alone cannot prove coverage.
export function validateActivityResult(input: unknown, output: unknown): ActivityAnalysisResult {
	const request = activityAnalysisInputSchema.parse(input);
	const result = activityAnalysisResultSchema.parse(output);
	if (request.requestId !== result.requestId) throw new Error('Mismatched request');
	const exactIds = (expected: string[], actual: string[]) => {
		const ids = new Set(actual);
		return (
			ids.size === actual.length &&
			ids.size === expected.length &&
			expected.every((x) => ids.has(x))
		);
	};
	if (
		!exactIds(
			request.sentences.map((s) => s.sentenceId),
			result.sentences.map((s) => s.sentenceId),
		)
	)
		throw new Error('Sentence coverage mismatch');
	if (
		!exactIds(
			request.occurrences.map((o) => o.occurrenceId),
			result.interpretations.map((o) => o.occurrenceId),
		)
	)
		throw new Error('Occurrence coverage mismatch');
	const occurrences = new Map(request.occurrences.map((o) => [o.occurrenceId, o]));
	const proposals = new Map(result.proposals.map((p) => [p.proposalId, p]));
	if (proposals.size !== result.proposals.length) throw new Error('Duplicate proposal IDs');
	if (result.proposals.some((p) => !occurrences.has(p.occurrenceId)))
		throw new Error('Foreign proposal occurrence');
	for (const interpretation of result.interpretations) {
		const occurrence = occurrences.get(interpretation.occurrenceId)!;
		if (
			interpretation.selectedAnalysisId &&
			!occurrence.candidateAnalysisIds.includes(interpretation.selectedAnalysisId)
		)
			throw new Error('Analysis was not a candidate for this occurrence');
		if (
			interpretation.selectedProposalId &&
			proposals.get(interpretation.selectedProposalId)?.occurrenceId !== interpretation.occurrenceId
		)
			throw new Error('Proposal belongs to another occurrence');
	}
	return result;
}
