import {TokenType, type Token} from '../types/token';
import type {TokenStorage} from '../types/database';

/** An unavailable/malformed dictionary must not be interpreted as an empty one. */
export function requireTokenStorage(value: unknown): TokenStorage {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new Error('Vocabulary storage is unavailable or invalid');
	}
	const storage = value as TokenStorage;
	const groups = [
		[storage.words, TokenType.Word],
		[storage.punctuationSigns, TokenType.PunctuationSign],
		[storage.emojis, TokenType.Emoji],
	] as const;
	for (const [group, type] of groups) {
		if (!group || typeof group !== 'object' || Array.isArray(group)) {
			throw new Error('Vocabulary storage has an invalid group');
		}
		for (const [id, token] of Object.entries(group)) {
			if (!token || token.tokenId !== id || token.tokenType !== type) {
				throw new Error('Vocabulary storage has an invalid token identity');
			}
		}
	}
	return storage;
}

export class VocabularyIndex {
	private readonly ids: Set<string>;
	constructor(ids: Iterable<string>) { this.ids = new Set(ids); }

	async getTokenIds(): Promise<Set<string>> { return new Set(this.ids); }

	async filterExistingTokens(tokens: Token[]): Promise<{existingTokens: Token[]; newTokens: Token[]}> {
		const existingTokens: Token[] = [], newTokens: Token[] = [];
		for (const token of tokens) (this.ids.has(token.tokenId) ? existingTokens : newTokens).push(token);
		return {existingTokens, newTokens};
	}
}
