import {z} from 'zod';
import {sentenceSchema, learningInsightSchema} from '../types/sentence';
import {senseSchema} from '../types/sense';
import {TokenType} from '../types/token';
import {ProcessingStage} from '../types/processing';
import type {ContentProcessingContext} from './ContentProcessingPipeline';
import type {ContentStage} from './ContentBatching';

// Validate locally; never change the response schemas sent to AI.
const translatedSentence = sentenceSchema.omit({processingState: true});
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

function sameIds(expected: string[], actual: string[]): boolean {
	const ids = new Set(actual);
	return ids.size === actual.length && expected.length === actual.length && expected.every(id => ids.has(id));
}

function hasError(item: {processingState?: {stage?: string; error?: unknown}}): boolean {
	return item.processingState?.stage === ProcessingStage.ERROR || !!item.processingState?.error;
}

function validTranslations(before: ContentProcessingContext, after: ContentProcessingContext): boolean {
	const expected = before.sentences.deduplicated;
	const actual = after.sentences.enriched;
	if (!sameIds(expected.map(s => s.sentenceId), actual.map(s => s.sentenceId))) return false;
	const byId = new Map(expected.map(sentence => [sentence.sentenceId, sentence]));
	return actual.every(sentence => {
		const original = byId.get(sentence.sentenceId)!;
		return translatedSentence.safeParse(sentence).success && !hasError(sentence) &&
			sentence.content === original.content &&
			JSON.stringify(sentence.tokenIds) === JSON.stringify(original.tokenIds) &&
			!!sentence.translations.english.literal.trim() &&
			!!sentence.translations.english.contextual.trim();
	});
}

/** Intentionally conservative: flags default to false, so they cannot prove an AI stage succeeded. */
export function canReuseStage(
	stage: ContentStage, before: ContentProcessingContext, after: ContentProcessingContext,
): boolean {
	switch (stage) {
		case 'format':
			return after.sentences.formatted.every(s => sentenceSchema.safeParse(s).success && !hasError(s)) &&
				new Set(after.sentences.formatted.map(s => s.content)).size === after.sentences.deduplicated.length;
		case 'identify': {
			const ids = new Set(after.sentences.formatted.flatMap(s => s.tokenIds));
			return sameIds([...ids], after.tokens.deduplicated.map(t => t.tokenId)) &&
				after.tokens.deduplicated.every(t => !hasError(t));
		}
		case 'translate': return validTranslations(before, after);
		case 'insights':
			return validTranslations(before, after) &&
				after.sentences.enriched.every(s => s.learningInsights !== undefined &&
					learningInsightSchema.safeParse(s.learningInsights).success);
		case 'senses': {
			const originals = new Map(before.tokens.words.map(token => [token.tokenId, token]));
			return sameIds(before.tokens.words.map(t => t.tokenId), after.tokens.enriched.map(t => t.tokenId)) &&
				after.tokens.enriched.every(t => t.tokenType === TokenType.Word && !hasError(t) &&
					t.content === originals.get(t.tokenId)?.content &&
					t.normalizedToken === originals.get(t.tokenId)?.normalizedToken &&
					Array.isArray(t.senses) && t.senses.length > 0 &&
					new Set(t.senses.map(s => s.senseId)).size === t.senses.length &&
					t.senses.every(s => senseSchema.safeParse(s).success && s.tokenId === t.tokenId &&
						s.translations.english.length > 0 && s.translations.english.every(text => text.trim())));
		}
		case 'cognates': case 'slang': case 'grammar':
			// Non-empty outputs cannot prove success without changing the existing response/call boundary.
			return before.tokens.enriched.every(t => t.tokenType !== TokenType.Word) &&
				JSON.stringify(before.tokens) === JSON.stringify(after.tokens);
	}
}
