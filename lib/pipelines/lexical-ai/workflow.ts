import type { PreparedSource } from '../song/source';
import { validateIdentityInput } from '../../ai/lexical/validation';
import type { IdentityRecoveryInput } from '../../contracts/lexical-ai/identity-input';
import type { IdentityRecoveryOutput } from '../../contracts/lexical-ai/identity-output';
import type { LexicalReviewInput } from '../../contracts/lexical-ai/review-input';
import type { LexicalReviewOutput } from '../../contracts/lexical-ai/review-output';
import type { ClarificationReport } from '../../contracts/clarification/report';
import type { DictionaryEvidence } from '../../contracts/providers/kaikki/report';
import { validateIdentityRecovery, validateLexicalReview } from '../../ai/lexical/validation';
import { planIdentityRecovery, planLexicalReview } from './planning';
import { recoveredLookupWords, finalLookupWords } from './lookup-plan';
import { projectReviewItems } from './review-projection';
export interface LexicalEvidenceSnapshot {
	source: PreparedSource;
	clarification: ClarificationReport;
	dictionaryEvidence: DictionaryEvidence | null;
}
export interface LexicalAiPorts {
	recoverIdentity(input: IdentityRecoveryInput): Promise<unknown>;
	reviewLexicon(input: LexicalReviewInput): Promise<unknown>;
	// The host reuses caches and supplies the combined ORIGINAL + recovered forms snapshot.
	enrich(words: string[], phase: 'RECOVERED' | 'FINAL'): Promise<LexicalEvidenceSnapshot>;
}
/** Two AI stages, each bounded to explicit batches. No translation, acceptance, writes or recursive retries. */
export async function runLexicalAi(
	initial: LexicalEvidenceSnapshot,
	completed: ReadonlySet<string>,
	ports: LexicalAiPorts,
) {
	const identity: Array<{ input: IdentityRecoveryInput; output: IdentityRecoveryOutput }> = [];
	const review: Array<{ input: LexicalReviewInput; output: LexicalReviewOutput }> = [];
	for (const input of planIdentityRecovery(initial.clarification, initial.source))
		identity.push({
			input,
			output: validateIdentityRecovery(
				input,
				await ports.recoverIdentity(validateIdentityInput(input)),
			),
		});
	const recoveredWords = [
		...new Set(identity.flatMap((b) => recoveredLookupWords(b.input, b.output))),
	];
	const recovered = recoveredWords.length
		? await ports.enrich(recoveredWords, 'RECOVERED')
		: initial;
	const items = projectReviewItems(recovered.clarification, recovered.dictionaryEvidence, identity);
	for (const input of planLexicalReview(items, completed))
		review.push({ input, output: validateLexicalReview(input, await ports.reviewLexicon(input)) });
	const finalWords = [...new Set(review.flatMap((b) => finalLookupWords(b.input, b.output)))];
	const finalEvidence = finalWords.length ? await ports.enrich(finalWords, 'FINAL') : recovered;
	return {
		identity,
		review,
		recoveredWords,
		finalWords,
		finalEvidence,
		acceptedDictionaryWrites: 0 as const,
	};
}
