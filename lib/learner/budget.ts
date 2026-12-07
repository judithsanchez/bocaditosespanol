import type { PrismaClient } from '../generated/prisma/client';
// Conservative USD 1 reservation exceeds bounded 60KB input + 24k output at
// the pinned Sonnet 5.5 standard rates. No tools, retries or premium service tier.
const reserveMicros = 1_000_000;
export async function reserveTranslation(db: PrismaClient, requestId: string) {
	const month = new Date().toISOString().slice(0, 7);
	return db.$transaction(async (tx) => {
		// One transaction/row lock serializes all instances. A duplicate UUID fails
		// before a paid request; uncertain failures retain their reservation.
		await tx.learnerTranslationBudget.upsert({ where: { month }, create: { month }, update: {} });
		const updated = await tx.learnerTranslationBudget.updateMany({
			where: { month, reservedMicros: { lte: 10_000_000 - reserveMicros } },
			data: { reservedMicros: { increment: reserveMicros } },
		});
		if (updated.count !== 1) throw Error('MONTHLY_BUDGET_EXHAUSTED');
		await tx.learnerTranslationCharge.create({
			data: { id: requestId, month, reservedMicros: reserveMicros },
		});
		return { month, requestId };
	});
}
export async function settleTranslation(
	db: PrismaClient,
	reservation: { month: string; requestId: string },
	estimatedUsd: number | null,
) {
	// Retain the full reservation if billing is unknown. Round up with margin.
	if (estimatedUsd === null || !Number.isFinite(estimatedUsd) || estimatedUsd < 0) return;
	const charge = Math.min(reserveMicros, Math.ceil(estimatedUsd * 1_000_000 * 1.2));
	await db.$transaction(async (tx) => {
		const updated = await tx.learnerTranslationCharge.updateMany({
			where: { id: reservation.requestId, settled: false },
			data: { settled: true, reservedMicros: charge },
		});
		if (updated.count)
			await tx.learnerTranslationBudget.update({
				where: { month: reservation.month },
				data: { reservedMicros: { decrement: reserveMicros - charge } },
			});
	});
}
