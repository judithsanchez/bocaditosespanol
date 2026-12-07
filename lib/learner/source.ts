import type { PrismaClient } from '../generated/prisma/client';
import { learnerActivitySchema } from '../contracts/api/learner-activity';
/** Hosted read: the song as published by sync:learner. No LRCLIB, Claude or admin data. */
export async function learnerSource(db: PrismaClient, songId: string) {
	const row = await db.learnerSongActivity.findUnique({ where: { songId } });
	if (!row) throw Error('SONG_NOT_AVAILABLE');
	const activity = learnerActivitySchema.parse(row.activity);
	if (activity.songId !== songId) throw Error('SONG_NOT_AVAILABLE');
	return activity;
}
