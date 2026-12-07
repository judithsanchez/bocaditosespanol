import type { Prisma, PrismaClient } from '../../generated/prisma/client';
import type { PageQuery } from '../../contracts/api/pagination';
import type { SongListQuery } from '../../contracts/api/song';
import { toGrammarSummary } from '../../contracts/song/to-grammar-summary';
import { grammarAggregateSchema } from '../../contracts/song/grammar-aggregate';
import { after, keyset, page } from '../pagination';
import { notFound } from '../errors';
import { isSelected } from '../../contracts/shared/is-selected';
const songInclude = {
	artists: { orderBy: { creditOrder: 'asc' }, include: { artist: true } },
	_count: { select: { adminLyricRevisions: true } },
} satisfies Prisma.SongInclude;
type SongRow = Prisma.SongGetPayload<{ include: typeof songInclude }>;
export const catalogueWhere = {
	// A video is optional: songs without one open as text-only.
	artists: { some: {} },
} satisfies Prisma.SongWhereInput;
function card(r: SongRow) {
	return {
		id: r.id,
		title: r.title,
		youtubeVideoId: r.youtubeVideoId,
		level: r.level,
		artists: r.artists.map((a) => ({ id: a.artist.id, name: a.artist.name })),
	};
}
function adminCard(r: SongRow) {
	return {
		...card(r),
		lrclibRecordId: r.lrclibRecordId,
		createdAt: r.createdAt.toISOString(),
		updatedAt: r.updatedAt.toISOString(),
		catalogueReady: r.artists.length > 0,
		sourceRevisionCount: r._count.adminLyricRevisions,
	};
}
export class SongReads {
	constructor(
		private readonly db: PrismaClient,
		private readonly admin: boolean,
	) {}
	async list(q: SongListQuery) {
		const rows = await this.db.song.findMany({
			where: {
				...after(q),
				...(!this.admin ? catalogueWhere : {}),
				...(q.artistId ? { artists: { some: { artistId: q.artistId } } } : {}),
				...(q.q ? { title: { contains: q.q, mode: 'insensitive' } } : {}),
				...(q.topic
					? {
							grammarProfile: {
								topics: {
									some: { topicCode: q.topic, state: 'READY', occurrenceCount: { gt: 0 } },
								},
							},
						}
					: {}),
			},
			include: songInclude,
			...keyset(q),
		});
		const result = page(rows.map(this.admin ? adminCard : card), q);
		if (this.admin) return result;
		const version = await this.db.learnerDataVersion.findUnique({ where: { id: 1 } });
		return { ...result, dataVersion: version?.version ?? null };
	}
	async artists(q: PageQuery) {
		return page(
			await this.db.artist.findMany({
				where: {
					...after(q),
					...(!this.admin ? { songs: { some: { song: catalogueWhere } } } : {}),
				},
				...keyset(q),
				select: { id: true, name: true },
			}),
			q,
		);
	}

	async require(id: string) {
		const r = await this.db.song.findFirst({
			where: { id, ...(!this.admin ? catalogueWhere : {}) },
			include: songInclude,
		});
		return r ?? notFound();
	}
	async detail(id: string) {
		const r = await this.require(id);
		if (this.admin) return adminCard(r);
		return { ...card(r), grammar: await this.grammar(id) };
	}
	async grammar(id: string) {
		await this.require(id);
		const r = await this.db.songGrammarProfile.findUnique({
			where: { songId: id },
			include: { topics: { orderBy: { topicCode: 'asc' } } },
		});
		if (!r) return null;
		const aggregate = grammarAggregateSchema.parse({
			...r,
			topics: r.topics.map(({ songId, ...topic }) => topic),
			analyzedAt: r.analyzedAt.toISOString(),
		});
		return this.admin ? aggregate : toGrammarSummary(aggregate);
	}
	async vocabulary(id: string, q: PageQuery) {
		await this.require(id);
		const rows = await this.db.songWord.findMany({
			where: {
				songId: id,
				...(q.cursor ? { entryId: { gt: q.cursor } } : {}),
				...(!this.admin
					? {
							OR: [
								{ ownerOverride: 'INCLUDE' as const },
								{ ownerOverride: 'INHERIT' as const, automaticSelected: true },
							],
						}
					: {}),
				...(!this.admin ? { entry: { state: 'ACCEPTED' } } : {}),
			},
			include: {
				entry: { select: { lemma: true } },
				meanings: {
					where: !this.admin ? { sense: { state: 'ACCEPTED' } } : {},
					orderBy: { senseId: 'asc' },
				},
			},
			orderBy: { entryId: 'asc' },
			take: q.limit + 1,
		});
		return {
			items: rows.slice(0, q.limit).map((r) => ({
				entryId: r.entryId,
				lemma: r.entry.lemma,
				senseIds: r.meanings
					.filter((m) =>
						isSelected({ automaticSelected: m.automaticSelected, ownerOverride: m.ownerOverride }),
					)
					.map((s) => s.senseId),
			})),
			nextCursor: rows.length > q.limit ? rows[q.limit - 1].entryId : null,
		};
	}
}
