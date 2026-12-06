import { createHash } from 'node:crypto';
import type { DictionaryRepository } from '../../database/DictionaryRepository';
import { ownerCorrectionSchema } from '../../contracts/token-run/owner-correction';
import type { SourceInput } from '../../contracts/source/input';
import type { TokenRunWord } from '../../contracts/token-run/result';
import { prepareSource } from '../song/source';
import { lexicalKey } from '../../contracts/shared/lexical-key';
export const sourceDigest = (text: string) => createHash('sha256').update(text).digest('hex');
/** Owner-only, exact source spans. No completion becomes a global spelling alias. */
export async function applyOwnerCorrections(input: SourceInput, db: DictionaryRepository) {
	const source = prepareSource(input);
	const rows = await db.client.adminTokenCorrection.findMany({
		where: { sourceDigest: sourceDigest(input.text) },
	});
	const corrections = rows.map(({ createdAt, ...row }) => ownerCorrectionSchema.parse(row));
	const spans = [...(input.displayOnlySpans ?? [])];
	const completed = new Map<string, TokenRunWord>();
	const targets = await db.lookup(corrections.flatMap((c) => (c.targetForm ? [c.targetForm] : [])));
	for (const c of corrections) {
		const occurrence = source.occurrences.find(
			(o) =>
				o.sourceStart === c.sourceStart &&
				o.sourceEnd === c.sourceEnd &&
				lexicalKey(o.surface) === c.form,
		);
		if (!occurrence) throw Error('OWNER_CORRECTION_SPAN_MISMATCH');
		if (c.action === 'FOREIGN_LANGUAGE') {
			if (!spans.some((s) => s.start < c.sourceEnd && s.end > c.sourceStart))
				spans.push({ start: c.sourceStart, end: c.sourceEnd, reason: 'FOREIGN_LANGUAGE' });
		} else {
			const target = targets.get(c.targetForm!);
			// Form-level pipeline can bypass only when every occurrence has the same confirmed completion.
			const occurrences = source.occurrences.filter(
				(o) => lexicalKey(o.surface) === c.form && !o.displayOnlyReason,
			);
			if (
				target &&
				occurrences.every((o) =>
					corrections.some(
						(r) =>
							r.action === 'CONTEXTUAL_COMPLETION' &&
							r.targetForm === c.targetForm &&
							r.sourceStart === o.sourceStart &&
							r.sourceEnd === o.sourceEnd,
					),
				)
			) {
				completed.set(c.form, {
					...target,
					form: c.form,
					standardForms: [c.targetForm!],
					occurrenceIds: occurrences.map((o) => o.occurrenceId),
					reasons: ['Owner-confirmed interrupted word in this source only'],
				});
			}
		}
	}
	return {
		input: { ...input, displayOnlySpans: spans.sort((a, b) => a.start - b.start) },
		completed,
	};
}
