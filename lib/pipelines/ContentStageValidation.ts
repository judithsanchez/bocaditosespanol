import {z} from 'zod';
import {learningInsightSchema} from '../types/sentence';
import type {ContentProcessingContext} from '../types/legacyProcessing';

// Validate locally; never change the response schemas sent to AI.
const insightsResponse = z.array(z.object({
	sentenceId: z.string(), content: z.string().optional(), learningInsights: learningInsightSchema,
}));

export function validateInsightsResponse(
	input: ContentProcessingContext['sentences']['enriched'], response: unknown,
): void {
	const parsed = insightsResponse.safeParse(response);
	if (!parsed.success) throw new Error('Invalid learning insights response');
	const expected = new Map(input.map(sentence => [sentence.sentenceId, sentence.content]));
	const seen = new Set<string>();
	for (const result of parsed.data) {
		if (seen.has(result.sentenceId) || !expected.has(result.sentenceId) ||
			(result.content !== undefined && expected.get(result.sentenceId) !== result.content)) {
			throw new Error('Learning insights contain duplicate or mismatched sentences');
		}
		seen.add(result.sentenceId);
	}
	// A selected subset, including an empty selection, is legitimate for insights.
}
