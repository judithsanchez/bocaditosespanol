import type { PrismaClient } from '../generated/prisma/client';
import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import { alignLyricTiming } from '../translation/align-timing';
/** Exact ordered text alignment only: never guess timing for changed lyrics. */
export class AdminLyricTimingRepository {
	constructor(private readonly db: PrismaClient) {}
	async save(sourceRevisionId: string, syncedLyrics: string | null) {
		if (!syncedLyrics) return false;
		const row = await this.db.adminLyricRevision.findUniqueOrThrow({
			where: { id: sourceRevisionId },
		});
		const source = adminLyricRevisionSchema.parse({
			audience: 'ADMIN',
			revisionId: row.id,
			songId: row.songId,
			createdAt: row.createdAt.toISOString(),
			lyrics: row.lyrics,
			sentences: row.sentences,
		});
		const snapshot = alignLyricTiming(source.lyrics, source.sentences, syncedLyrics);
		if (!snapshot) return false;
		await this.db.adminLyricTiming.upsert({
			where: { sourceRevisionId },
			create: { sourceRevisionId, snapshot },
			update: { snapshot },
		});
		return true;
	}
}
