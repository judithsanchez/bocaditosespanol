import { isDeepStrictEqual } from 'node:util';
import type { PrismaClient } from '../generated/prisma/client';
import { Prisma } from '../generated/prisma/client';
import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import { adminTranslationRunSchema } from '../contracts/translation/admin-run';
import { projectAdminTranslationWrite } from '../translation/boundaries';
/** Admin-only adapter. No hosted learner route imports this repository; the local
 * publish builder reads the owner-chosen run through it. */
export class AdminTranslationRepository {
	constructor(private readonly client: PrismaClient) {}
	async append(sourceValue: unknown, runValue: unknown) {
		const data = projectAdminTranslationWrite(sourceValue, runValue);
		return this.client.$transaction(async (tx) => {
			const previous = await tx.adminLyricRevision.findUnique({ where: { id: data.source.id } });
			if (previous) {
				if (
					previous.songId !== data.source.songId ||
					previous.lyrics !== data.source.lyrics ||
					!isDeepStrictEqual(previous.sentences, data.source.sentences)
				)
					throw Error('IMMUTABLE_SOURCE_MISMATCH');
			} else
				await tx.adminLyricRevision.create({
					data: { ...data.source, sentences: data.source.sentences as Prisma.InputJsonValue },
				});
			return tx.adminTranslationRun.create({
				data: { ...data.run, snapshot: data.run.snapshot as unknown as Prisma.InputJsonValue },
			});
		});
	}
	async read(runId: string) {
		const stored = await this.client.adminTranslationRun.findUniqueOrThrow({
			where: { id: runId },
			include: { source: true },
		});
		const source = adminLyricRevisionSchema.parse({
			audience: 'ADMIN',
			revisionId: stored.source.id,
			songId: stored.source.songId,
			createdAt: stored.source.createdAt.toISOString(),
			lyrics: stored.source.lyrics,
			sentences: stored.source.sentences,
		});
		const run = adminTranslationRunSchema.parse(stored.snapshot);
		projectAdminTranslationWrite(source, run);
		if (run.metadata.runId !== stored.id || run.sourceRevisionId !== stored.sourceRevisionId)
			throw Error('RUN_ID_MISMATCH');
		return { source, run };
	}
	/** Newest run of the song's newest lyric revision, as the admin activity shows it.
	 * Learners may be given it when COMPLETE, or NEEDS_REVIEW and accepted by the owner. */
	async latestForSong(songId: string) {
		const revision = await this.client.adminLyricRevision.findFirst({
			where: { songId },
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			select: { id: true },
		});
		if (!revision) return null;
		const latest = await this.client.adminTranslationRun.findFirst({
			where: { sourceRevisionId: revision.id },
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			select: { id: true, acceptance: { select: { runId: true } } },
		});
		if (!latest) return { revisionId: revision.id, run: null, accepted: false };
		const { source, run } = await this.read(latest.id);
		return { revisionId: source.revisionId, source, run, accepted: latest.acceptance !== null };
	}
	/** Owner accepts the song's newest NEEDS_REVIEW run; refuses any older or other run. */
	async accept(songId: string, runId: string) {
		const latest = await this.latestForSong(songId);
		if (!latest?.run || latest.run.metadata.runId !== runId) throw Error('STALE_RUN');
		if (latest.run.result.status !== 'NEEDS_REVIEW') throw Error('NOT_NEEDS_REVIEW');
		await this.client.adminTranslationAcceptance.upsert({
			where: { runId },
			create: { runId },
			update: {},
		});
	}
}
/** Whether learners may be given this run's translations. */
export function publishableRun(
	latest: Awaited<ReturnType<AdminTranslationRepository['latestForSong']>>,
) {
	const run = latest?.run;
	if (!run || run.result.status === 'FAILED') return null;
	return run.result.status === 'COMPLETE' || latest.accepted ? run.result.output : null;
}
