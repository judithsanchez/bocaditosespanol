import type { PrismaClient } from '../generated/prisma/client';
import { lrclibSongMetadataSchema } from '../contracts/providers/lrclib/raw/song-metadata';
import { youtubeVideoIdSchema } from '../contracts/providers/youtube/video-id';
import { stableId } from './identity';
/** Import provider metadata independently of AI and immutable translation history. */
export class LrclibSongRepository {
	constructor(private readonly client: PrismaClient) {}
	async save(input: unknown, videoId?: string) {
		const youtubeVideoId = videoId === undefined ? undefined : youtubeVideoIdSchema.parse(videoId);
		const record = lrclibSongMetadataSchema.parse(input);
		// LRCLIB supplies one artist display string, not artist IDs. Do not split it
		// or merge unrelated artists merely because their names happen to match.
		const artistId = stableId(['lrclib-artist-credit', record.id]);
		return this.client.$transaction(async (tx) => {
			await tx.$executeRaw`SELECT pg_advisory_xact_lock(572912)`;
			const song = await tx.song.upsert({
				where: { lrclibRecordId: record.id },
				create: {
					id: stableId(['lrclib-song', record.id]),
					lrclibRecordId: record.id,
					title: record.trackName,
					youtubeVideoId,
				},
				update: {
					title: record.trackName,
					...(youtubeVideoId === undefined ? {} : { youtubeVideoId }),
				},
			});
			const credits = await tx.songArtist.findMany({ where: { songId: song.id } });
			if (credits.some((c) => c.artistId !== artistId || c.creditOrder !== 0))
				throw Error('EXISTING_ARTIST_CREDIT_CONFLICT');
			await tx.artist.upsert({
				where: { id: artistId },
				create: { id: artistId, name: record.artistName },
				update: { name: record.artistName },
			});
			await tx.songArtist.upsert({
				where: { songId_artistId: { songId: song.id, artistId } },
				create: { songId: song.id, artistId, creditOrder: 0 },
				update: {},
			});
			return song;
		});
	}
}
