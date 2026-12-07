import type { PrismaClient } from '../generated/prisma/client';
import { resolveWordLinks, wordLookupKey } from './word-links';
import { meaningDecisionSchema, meaningReviewSchema } from '../contracts/token-run/meaning-review';

export class AdminMeaningRepository {
	constructor(private readonly db: PrismaClient) {}
	async read(form: string) {
		const links = (await resolveWordLinks(this.db, [form], true, true)).get(wordLookupKey(form));
		const rows = await this.db.dictionaryEntry.findMany({
			where: { id: { in: links?.entryIds ?? [] } },
			orderBy: { id: 'asc' },
			include: {
				senses: {
					orderBy: { displayOrder: 'asc' },
					include: { translations: { orderBy: { displayOrder: 'asc' } } },
				},
			},
		});
		return meaningReviewSchema.parse(
			rows.map((e) => ({
				id: e.id,
				lemma: e.lemma,
				partOfSpeech: e.partOfSpeech,
				senses: e.senses.map((s) => ({
					id: s.id,
					displayOrder: s.displayOrder,
					state: s.state,
					meaningKind: s.meaningKind,
					deleted: s.deletedAt !== null,
					translations: s.translations.map((t) => ({
						id: t.id,
						text: t.text,
						displayOrder: t.displayOrder,
						deleted: t.deletedAt !== null,
					})),
				})),
			})),
		);
	}
	async decide(value: unknown) {
		const d = meaningDecisionSchema.parse(value);
		await this.db.$transaction(async (tx) => {
			// Share the import lock so curation and additive imports cannot overwrite each other.
			await tx.$executeRaw`SELECT pg_advisory_xact_lock(572911)`;
			const sense = await tx.sense.findFirstOrThrow({
				where: { id: d.senseId, entryId: d.entryId },
			});
			if (d.action === 'ACCEPT') {
				// Owner acceptance of an AI-proposed (candidate) definition. Its entry becomes
				// accepted too, so learners can link the word and the sync can publish it.
				if (sense.state !== 'CANDIDATE' || sense.deletedAt) throw Error('NOT_A_CANDIDATE');
				await tx.sense.update({ where: { id: sense.id }, data: { state: 'ACCEPTED' } });
				await tx.dictionaryEntry.updateMany({
					where: { id: sense.entryId, state: 'CANDIDATE' },
					data: { state: 'ACCEPTED' },
				});
				return;
			}
			const target = d.translationId
				? await tx.senseTranslation.findFirstOrThrow({
						where: { id: d.translationId, senseId: sense.id },
					})
				: sense;
			if (d.action === 'DELETE' || d.action === 'RESTORE') {
				const data = { deletedAt: d.action === 'DELETE' ? new Date() : null };
				if (d.translationId) await tx.senseTranslation.update({ where: { id: target.id }, data });
				else await tx.sense.update({ where: { id: target.id }, data });
				return;
			}
			const rows = d.translationId
				? await tx.senseTranslation.findMany({
						where: { senseId: sense.id },
						orderBy: { displayOrder: 'asc' },
					})
				: await tx.sense.findMany({
						where: { entryId: sense.entryId },
						orderBy: { displayOrder: 'asc' },
					});
			const index = rows.findIndex((r) => r.id === target.id);
			const other = rows[index + (d.action === 'UP' ? -1 : 1)];
			if (!other) return;
			// Temporary unused order avoids the immediate unique constraint during the swap.
			const temporary = Math.max(...rows.map((r) => r.displayOrder)) + 1;
			for (const [id, displayOrder] of [
				[target.id, temporary],
				[other.id, target.displayOrder],
				[target.id, other.displayOrder],
			] as const) {
				if (d.translationId)
					await tx.senseTranslation.update({ where: { id }, data: { displayOrder } });
				else await tx.sense.update({ where: { id }, data: { displayOrder } });
			}
		});
	}
}
