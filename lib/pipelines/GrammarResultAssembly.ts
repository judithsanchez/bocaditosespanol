import {TokenType, type Token, type WordToken} from '../types/token';
import type {PartOfSpeech} from '../types/partsOfSpeech';

/** Merge each category into the original tokens, retaining all senses, order and non-words. */
export function mergeGrammarResults(
	original: Token[], results: Array<{type: PartOfSpeech; enriched: WordToken[]}>,
): Token[] {
	const updates = new Map<string, Map<string, WordToken['senses'][number]>>();
	for (const {type, enriched} of results) {
		for (const token of enriched) {
			let senses = updates.get(token.tokenId);
			if (!senses) { senses = new Map(); updates.set(token.tokenId, senses); }
			for (const sense of token.senses) {
				if (sense.partOfSpeech === type && sense.grammaticalInfo !== undefined) {
					senses.set(sense.senseId, sense);
				}
			}
		}
	}
	return original.map(token => token.tokenType !== TokenType.Word ? token : {
		...token,
		senses: token.senses.map(sense => {
			const update = updates.get(token.tokenId)?.get(sense.senseId);
			return update ? {...sense, grammaticalInfo: update.grammaticalInfo,
				lastUpdated: update.lastUpdated} : sense;
		}),
	});
}
