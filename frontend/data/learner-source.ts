import { songPageSchema } from '../../lib/contracts/api/song';
import { learnerActivitySchema } from '../../lib/contracts/api/learner-activity';
import { readSong, saveSong } from './song-cache';
export class LearnerRequestError extends Error {}
// Meanings arrive with the song's activity; word taps read them from memory.
type LearnerEntry = {
	detail: { identity: { id: string; lemma: string; partOfSpeech: string } };
	senses: { englishTranslations: string[] }[];
};
let entries = new Map<string, LearnerEntry>();
type SongCard = ReturnType<typeof songPageSchema.parse>['items'][number];
// Catalogue cards seen this session, saved alongside an opened song.
const cards = new Map<string, SongCard>();
// Published data version from this session's catalogue; undefined until the list loads.
let dataVersion: string | null | undefined;
async function read(resource: string, params: Record<string, string> = {}, signal?: AbortSignal) {
	const response = await fetch('/api/learner?' + new URLSearchParams({ resource, ...params }), {
		signal,
		cache: 'no-store',
	});
	if (!response.ok) throw new LearnerRequestError('Could not load this song. Please try again.');
	return response.json();
}
export const learnerSource = {
	async listSongs(signal?: AbortSignal) {
		const items = [];
		let cursor: string | null = null;
		const seen = new Set<string>();
		do {
			const page = songPageSchema.parse(
				await read('songs', { limit: '100', ...(cursor ? { cursor } : {}) }, signal),
			);
			items.push(...page.items);
			dataVersion = page.dataVersion;
			for (const card of page.items) cards.set(card.id, card);
			cursor = page.nextCursor;
			if (cursor && seen.has(cursor)) throw Error('Repeated cursor');
			if (cursor) seen.add(cursor);
		} while (cursor);
		return items;
	},
	/** A song saved in this browser, so opening it needs no catalogue request. */
	cachedSong(id: string) {
		return readSong(id)?.card;
	},
	/** One request per song, translations included; a saved copy needs none. */
	async getActivity(id: string, signal?: AbortSignal) {
		const saved = readSong(id, dataVersion);
		const activity =
			saved?.activity ?? learnerActivitySchema.parse(await read('activity', { id }, signal));
		if (activity.songId !== id) throw Error('SOURCE_MISMATCH');
		const card = saved?.card ?? cards.get(id);
		if (!saved && card) saveSong(card, activity, dataVersion ?? null);
		entries = new Map(
			activity.entries.map(({ senses, ...identity }) => [
				identity.id,
				{ detail: { identity }, senses },
			]),
		);
		return activity;
	},
	async getEntry(id: string, _signal?: AbortSignal): Promise<LearnerEntry> {
		// An entry without accepted meanings shows the popup's "no meanings" message.
		return (
			entries.get(id) ?? { detail: { identity: { id, lemma: '', partOfSpeech: '' } }, senses: [] }
		);
	},
};
