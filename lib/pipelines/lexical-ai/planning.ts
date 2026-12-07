import type { PreparedSource } from '../song/source';
import { clarificationReportSchema } from '../../contracts/clarification/report';
import { identityRecoveryInputSchema } from '../../contracts/lexical-ai/identity-input';
import {
	lexicalReviewInputSchema,
	type LexicalReviewItem,
} from '../../contracts/lexical-ai/review-input';
/** Frequency and contextual ambiguity are not identity-recovery triggers. Provider failures wait. */
export function planIdentityRecovery(value: unknown, source: PreparedSource) {
	const report = clarificationReportSchema.parse(value);
	const items = report.forms
		.filter(
			(f) =>
				!f.reasons.includes('PROVIDER_RETRY') &&
				(!f.reasons.includes('NOT_CHECKED') || f.reasons.includes('MARKED_FORM')) &&
				((!f.candidates.length && !f.decompositions.length) || f.reasons.includes('MARKED_FORM')),
		)
		.map((f, i) => ({
			itemId: `identity-${i + 1}`,
			writtenForm: f.form,
			contexts: source.sentences.flatMap((sentence) => {
				const occurrences = source.occurrences.filter(
					(o) =>
						f.occurrenceIds.includes(o.occurrenceId) &&
						!o.displayOnlyReason &&
						o.sentenceId === sentence.sentenceId,
				);
				return occurrences.length
					? [
							{
								sentenceId: sentence.sentenceId,
								text: sentence.content,
								occurrences: occurrences.map((o) => ({
									occurrenceId: o.occurrenceId,
									surface: o.surface,
									start: o.start,
									end: o.end,
								})),
							},
						]
					: [];
			}),
			reasons: [
				...(f.candidates.length ? [] : ['NO_LEXICAL_IDENTITY' as const]),
				...(f.reasons.includes('MARKED_FORM') ? ['MARKED_SPELLING' as const] : []),
				...(f.reasons.includes('UNMAPPED_ANALYSIS') ? ['UNMAPPED_IDENTITY' as const] : []),
			],
			sourceStatus: f.reasons.includes('MARKED_FORM')
				? ('MARKED_FORM_SKIPPED' as const)
				: ('CHECKED' as const),
		}));
	return Array.from({ length: Math.ceil(items.length / 40) }, (_, i) =>
		identityRecoveryInputSchema.parse({
			version: 'identity-recovery-v2',
			language: 'es',
			items: items.slice(i * 40, i * 40 + 40),
		}),
	);
}
export const lexicalIdentityKey = (item: LexicalReviewItem) =>
	JSON.stringify([
		item.target.lemma.normalize('NFC').toLocaleLowerCase('es'),
		item.target.partOfSpeech,
		item.target.kind,
		item.target.nameKind,
	]);
/** Completed identities are explicit; merely existing in a DB is not proof of completed enrichment. */
export function planLexicalReview(
	items: LexicalReviewItem[],
	completedIdentities: ReadonlySet<string>,
) {
	const seen = new Map<string, LexicalReviewItem>();
	for (const item of items) {
		const key = lexicalIdentityKey(item);
		if (
			completedIdentities.has(key) ||
			item.target.kind === 'PROPER_NAME' ||
			item.existingMeanings.length ||
			!['AVAILABLE', 'NOT_FOUND'].includes(item.evidenceStatus)
		)
			continue;
		const old = seen.get(key);
		if (!old) {
			seen.set(key, item);
			continue;
		}
		// Combining evidence must preserve meaning IDs; conflicting duplicates are not silently overwritten.
		const meanings = new Map(old.existingMeanings.map((m) => [m.meaningId, m]));
		for (const m of item.existingMeanings) {
			if (
				meanings.has(m.meaningId) &&
				JSON.stringify(meanings.get(m.meaningId)) !== JSON.stringify(m)
			)
				throw new Error('Conflicting meaning identity');
			meanings.set(m.meaningId, m);
		}
		seen.set(key, {
			...old,
			status: old.status === 'INCOMPLETE' || item.status === 'INCOMPLETE' ? 'INCOMPLETE' : 'NEW',
			existingMeanings: [...meanings.values()],
			knownVariants: [...new Set([...old.knownVariants, ...item.knownVariants])],
			evidenceStatus: old.evidenceStatus === item.evidenceStatus ? old.evidenceStatus : 'PARTIAL',
		});
	}
	const unique = [...seen.values()].map((item, i) => ({
		...item,
		target: { ...item.target, targetId: 'lexeme-' + (i + 1) },
	}));
	return Array.from({ length: Math.ceil(unique.length / 20) }, (_, i) =>
		lexicalReviewInputSchema.parse({
			version: 'lexical-review-v3',
			language: 'es',
			items: unique.slice(i * 20, i * 20 + 20),
		}),
	);
}
