import { isDeepStrictEqual } from 'node:util';
import type { PrismaClient } from '../generated/prisma/client';
import { Prisma } from '../generated/prisma/client';
import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import type { SourceInput } from '../contracts/source/input';
import { prepareSource } from '../pipelines/song/source';
import { stableId } from './identity';
/** Persist the admin reading source independently of optional translation runs. */
export class AdminLyricRepository {
	constructor(private readonly client: PrismaClient) {}
	async save(songId: string, input: SourceInput) {
		const prepared = prepareSource(input);
		const sentences = prepared.sentences.map(({ sentenceId, start, end }) => ({
			sentenceId,
			start,
			end,
		}));
		const source = adminLyricRevisionSchema.parse({
			audience: 'ADMIN',
			revisionId: stableId(['admin-lyrics', songId, prepared.text, sentences]),
			songId,
			createdAt: new Date().toISOString(),
			lyrics: prepared.text,
			sentences,
		});
		const row = await this.client.adminLyricRevision.upsert({
			where: { id: source.revisionId },
			create: {
				id: source.revisionId,
				songId: source.songId,
				createdAt: new Date(source.createdAt),
				lyrics: source.lyrics,
				sentences: source.sentences as Prisma.InputJsonValue,
			},
			update: {},
		});
		if (
			row.songId !== songId ||
			row.lyrics !== source.lyrics ||
			!isDeepStrictEqual(row.sentences, source.sentences)
		)
			throw Error('IMMUTABLE_SOURCE_MISMATCH');
		return row;
	}
}
