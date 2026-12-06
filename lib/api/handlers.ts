import { LrclibSearch, LrclibSearchError } from '../providers/lrclib/search';
import { ReadApiError } from './errors';
import type { PrismaClient } from '../generated/prisma/client';
import { learnerRoutes, adminRoutes } from '../contracts/api/routes';
import type { ReadRoute, Output } from '../contracts/api/route';
import { GRAMMAR_TOPIC_CATALOGUE } from '../contracts/topics/grammar-topic-catalogue';
import { SongReads } from './repositories/songs';
import { DictionaryReads } from './repositories/dictionary';
import { AdminReads } from './repositories/admin';
export type Handlers<R extends Record<string, ReadRoute>> = {
	[K in keyof R]: (
		params: Output<R[K]['params']>,
		query: Output<R[K]['query']>,
	) => Promise<unknown>;
};
export function handlers(db: PrismaClient, admin: boolean) {
	const songs = new SongReads(db, admin),
		dictionary = new DictionaryReads(db, admin),
		privateData = new AdminReads(db);
	const common: Handlers<typeof learnerRoutes> = {
		health: async () => {
			await db.$queryRaw`SELECT 1`;
			return { status: 'ok', apiVersion: 'v1', audience: admin ? 'ADMIN' : 'LEARNER' };
		},
		topics: async () =>
			Object.entries(GRAMMAR_TOPIC_CATALOGUE).map(([code, v]) => ({ code, ...v })),
		artists: async (_, q) => songs.artists(q),
		songs: async (_, q) => songs.list(q),
		song: async (p) => songs.detail(p.id),
		grammar: async (p) => songs.grammar(p.id),
		vocabulary: async (p, q) => songs.vocabulary(p.id, q),
		entries: async (_, q) => dictionary.list(q),
		decompositions: async (_, q) => dictionary.decompositions(q.form),
		lookup: async (_, q) => dictionary.list(q, q.form),
		entry: async (p) => dictionary.detail(p.id),
		senses: async (p, q) => dictionary.senses(p.id, q),
		analyses: async (p, q) => dictionary.analyses(p.id, q),
		variants: async (p, q) => dictionary.variants(p.id, q),
		formations: async (p, q) => dictionary.formations(p.id, q),
		relations: async (p, q) => dictionary.relations(p.id, q),
		evidence: async (p, q) => dictionary.evidence(p.id, q),
		regions: async (_, q) => dictionary.regions(q),
	};
	const search = new LrclibSearch();
	const administration: Handlers<typeof adminRoutes> = {
		lrclibSearch: async (_, q) => {
			let items;
			try {
				items = await search.search(q.q);
			} catch (e) {
				if (e instanceof LrclibSearchError)
					throw new ReadApiError(
						e.code === 'BUSY' ? 429 : 503,
						e.code === 'BUSY' ? 'TOO_MANY_REQUESTS' : 'SOURCE_UNAVAILABLE',
						e.code === 'BUSY'
							? 'Search is busy. Please wait before retrying.'
							: e.code === 'TIMEOUT'
								? 'LRCLIB took too long to respond.'
								: e.code === 'INVALID_RESPONSE'
									? 'LRCLIB returned an unexpected response.'
									: 'Could not reach LRCLIB search.',
						undefined,
						e.retryAfterSeconds || 3,
					);
				throw e;
			}
			const saved = await db.song.findMany({
				where: { lrclibRecordId: { in: items.map((r) => r.id) } },
				select: { id: true, lrclibRecordId: true },
			});
			const ids = new Map(saved.map((s) => [s.lrclibRecordId, s.id]));
			return { items: items.map((r) => ({ ...r, savedSongId: ids.get(r.id) ?? null })), limit: 20 };
		},
		...common,
		entries: async (_, q) => dictionary.list(q),
		senseReview: async (_, q) => privateData.senseReview(q),
		dashboard: async () => privateData.dashboard(),
		proposals: async (_, q) => privateData.proposals(q),
		sources: async (p, q) => privateData.sources(p.id, q),
		source: async (p) => privateData.source(p.id),
		translations: async (p, q) => privateData.translations(p.id, q),
		translation: async (p) => privateData.translation(p.id),
		activity: async (p, q) => privateData.activity(p.id, q),
	};
	return admin ? administration : common;
}
