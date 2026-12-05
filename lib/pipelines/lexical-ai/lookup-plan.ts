import type { IdentityRecoveryInput } from '../../contracts/lexical-ai/identity-input';
import { validateIdentityRecovery, validateLexicalReview } from '../../ai/lexical/validation';
import type { LexicalReviewInput } from '../../contracts/lexical-ai/review-input';

/** At most one deterministic recovery pass; no recursive AI requests. */
export function recoveredLookupWords(input: IdentityRecoveryInput, raw: unknown): string[] {
	const output = validateIdentityRecovery(input, raw);
	return [
		...new Set(output.items.flatMap((i) => i.candidates.flatMap((c) => [c.standardForm, c.lemma]))),
	];
}
export function finalLookupWords(input: LexicalReviewInput, raw: unknown): string[] {
	const output = validateLexicalReview(input, raw);
	return [...new Set(output.items.flatMap((i) => i.additionalLookupTargets.map((t) => t.lemma)))];
}
