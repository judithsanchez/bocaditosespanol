import { z } from 'zod/v4';
import { songCardSchema, type songPageSchema } from '../../lib/contracts/api/song';
import {
	learnerActivitySchema,
	type LearnerActivity,
} from '../../lib/contracts/api/learner-activity';
import { LEARNER_CACHE_TTL_MS } from '../../lib/translation/policy';
// Owner decision 2026-12-07: a learner song (card, lyrics, words, meanings, translations) may be kept in
// this browser for 30 days, so reopening it makes no requests. Each copy remembers the
// published data version; once the catalogue reports a different one, the copy is dropped
// and the song is fetched again. Bump SONG_CACHE_VERSION only when the stored shape changes.
const SONG_CACHE_VERSION = 5;
const prefix = 'bocaditos:song:';
const maxEntries = 12;
type SongCard = ReturnType<typeof songPageSchema.parse>['items'][number];
const envelopeSchema = z
	.object({
		cacheVersion: z.literal(SONG_CACHE_VERSION),
		cachedAt: z.string().datetime(),
		expiresAt: z.string().datetime(),
		dataVersion: z.string().nullable(),
		card: z.unknown(),
		activity: z.unknown(),
	})
	.strict();
const key = (songId: string) => prefix + SONG_CACHE_VERSION + ':' + songId;
function storage() {
	// Local dev previews current local data on every open; only built sites keep copies.
	if (import.meta.env.DEV) return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
function parse(raw: string, now: number) {
	const cache = envelopeSchema.parse(JSON.parse(raw));
	const cachedAt = Date.parse(cache.cachedAt);
	const expiresAt = Date.parse(cache.expiresAt);
	if (now < cachedAt || now >= expiresAt || expiresAt - cachedAt > LEARNER_CACHE_TTL_MS)
		throw Error('EXPIRED');
	return {
		cachedAt,
		dataVersion: cache.dataVersion,
		card: songCardSchema.parse(cache.card),
		activity: learnerActivitySchema.parse(cache.activity),
	};
}
/** `current` is the data version from this session's catalogue; undefined when not loaded yet. */
export function readSong(
	songId: string,
	current?: string | null,
): { card: SongCard; activity: LearnerActivity } | null {
	const store = storage();
	try {
		const raw = store?.getItem(key(songId));
		if (!raw) return null;
		const song = parse(raw, Date.now());
		if (song.card.id !== songId || song.activity.songId !== songId) throw Error('MISMATCH');
		if (current !== undefined && current !== song.dataVersion) throw Error('STALE');
		return song;
	} catch {
		store?.removeItem(key(songId));
		return null;
	}
}
/** `activity` is the published song as served, translations included. */
export function saveSong(card: SongCard, activity: LearnerActivity, dataVersion: string | null) {
	const store = storage();
	if (!store || card.id !== activity.songId) return;
	try {
		const now = Date.now();
		const live: { key: string; at: number }[] = [];
		for (let i = 0; i < store.length; i++) {
			const k = store.key(i);
			if (!k?.startsWith(prefix)) continue;
			try {
				if (!k.startsWith(prefix + SONG_CACHE_VERSION + ':')) throw Error('OLD_VERSION');
				live.push({ key: k, at: parse(store.getItem(k)!, now).cachedAt });
			} catch {
				live.push({ key: k, at: 0 });
			}
		}
		live.sort((a, b) => a.at - b.at);
		for (const e of live.filter((e) => !e.at)) store.removeItem(e.key);
		const others = live.filter((e) => e.at && e.key !== key(card.id));
		while (others.length >= maxEntries) store.removeItem(others.shift()!.key);
		const value = JSON.stringify(
			envelopeSchema.parse({
				cacheVersion: SONG_CACHE_VERSION,
				cachedAt: new Date(now).toISOString(),
				expiresAt: new Date(now + LEARNER_CACHE_TTL_MS).toISOString(),
				dataVersion,
				card,
				activity,
			}),
		);
		// Storage is limited (~5 MB per site): drop the oldest songs until this one fits.
		for (;;) {
			try {
				store.setItem(key(card.id), value);
				return;
			} catch {
				const oldest = others.shift();
				if (!oldest) return;
				store.removeItem(oldest.key);
			}
		}
	} catch {
		/* Storage disabled or unusable: the song still works from the network. */
	}
}
