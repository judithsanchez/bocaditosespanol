import { isDeepStrictEqual } from 'node:util';
import type { PrismaClient } from '../generated/prisma/client';
import { Prisma } from '../generated/prisma/client';
import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import { adminTranslationRunSchema } from '../contracts/translation/admin-run';
import { projectAdminTranslationWrite } from '../translation/boundaries';
/** Admin CLI-only adapter. No user route imports this repository. */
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
}
