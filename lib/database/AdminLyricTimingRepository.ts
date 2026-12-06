import type { PrismaClient } from '../generated/prisma/client';
import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import { lyricTimingSchema } from '../contracts/translation/lyric-timing';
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
		const normalize = (s: string) => s.normalize('NFC').replace(/\s+/gu, '');
		const raw: { time: number; text: string }[] = [];
		const offset = Number(/\[offset:([+-]?\d+)\]/i.exec(syncedLyrics)?.[1] ?? 0) / 1000;
		for (const line of syncedLyrics.split(/\r\n|\n|\r/)) {
			const m = /^((?:\[\d+:\d{2}(?:\.\d+)?\])+)[ \t]*(.*)$/.exec(line);
			if (!m) {
				if (line.trim() && !/^\[[a-z]+:[^\]]*\]$/i.test(line.trim())) return false;
				continue;
			}
			for (const t of m[1].matchAll(/\[(\d+):(\d{2}(?:\.\d+)?)\]/g)) {
				if (Number(t[2]) >= 60) return false;
				raw.push({
					time: Math.max(0, Number(t[1]) * 60 + Number(t[2]) - offset),
					text: normalize(m[2]),
				});
			}
		}
		raw.sort((a, b) => a.time - b.time);
		if (!raw.length || raw.map((c) => c.text).join('') !== normalize(source.lyrics)) return false;
		const ranges = source.sentences.map((s) => ({
			id: s.sentenceId,
			start: normalize(source.lyrics.slice(0, s.start)).length,
			end: normalize(source.lyrics.slice(0, s.end)).length,
		}));
		let position = 0;
		const cues = raw.map((c) => {
			const s = ranges.find((s) => position >= s.start && position < s.end);
			position += c.text.length;
			return { startSeconds: c.time, sentenceId: c.text ? (s?.id ?? null) : null };
		});
		const snapshot = lyricTimingSchema.parse({ provider: 'LRCLIB', cues });
		await this.db.adminLyricTiming.upsert({
			where: { sourceRevisionId },
			create: { sourceRevisionId, snapshot },
			update: { snapshot },
		});
		return true;
	}
}
