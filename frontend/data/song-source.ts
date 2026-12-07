import { learnerSource } from './learner-source';
import { createAdminReadClient } from '../../lib/api/client/read-client';
import type { AdminActivity } from '../../lib/contracts/api/admin-activity';

// Local admin only. The shared client validates every request and response.
const api = /* @__PURE__ */ createAdminReadClient();

async function allPages<T>(
	read: (cursor?: string) => Promise<{ items: T[]; nextCursor: string | null }>,
): Promise<T[]> {
	const items: T[] = [];
	const seen = new Set<string>();
	let cursor: string | undefined;
	do {
		const page = await read(cursor);
		items.push(...page.items);
		if (page.nextCursor === null) return items;
		if (seen.has(page.nextCursor)) throw Error('Repeated page cursor');
		seen.add(page.nextCursor);
		cursor = page.nextCursor;
	} while (true);
}

const adminSongSource = {
	listSongs(signal?: AbortSignal) {
		return allPages((cursor) => api.read('songs', {}, { limit: 100, cursor }, { signal }));
	},
	// The admin view never creates translations, so it never reports one starting.
	async getActivity(
		songId: string,
		signal?: AbortSignal,
		_onTranslating?: () => void,
	): Promise<AdminActivity> {
		const first = await api.read('activity', { id: songId }, { limit: 25 }, { signal });
		const sentences = [...first.sentences];
		let offset = first.nextOffset;
		while (offset !== null) {
			const page = await api.read(
				'activity',
				{ id: songId },
				{
					limit: 25,
					offset,
					sourceRevisionId: first.sourceRevisionId,
					...(first.runId ? { runId: first.runId } : {}),
				},
				{ signal },
			);
			if (
				page.songId !== songId ||
				page.sourceRevisionId !== first.sourceRevisionId ||
				page.runId !== first.runId ||
				page.totalSentences !== first.totalSentences ||
				page.offset !== offset ||
				(page.nextOffset !== null && page.nextOffset <= offset)
			)
				throw Error('Activity changed while loading. Please reopen the song.');
			sentences.push(...page.sentences);
			offset = page.nextOffset;
		}
		if (
			first.songId !== songId ||
			sentences.length !== first.totalSentences ||
			new Set(sentences.map((s) => s.sentenceId)).size !== sentences.length
		)
			throw Error('Incomplete activity response');
		return { ...first, sentences, nextOffset: null };
	},
	async getEntry(id: string, signal?: AbortSignal) {
		const [detail, senses] = await Promise.all([
			api.read('entry', { id }, {}, { signal }),
			allPages((cursor) => api.read('senses', { id }, { limit: 100, cursor }, { signal })),
		]);
		return {
			detail,
			senses: senses
				.filter((sense) => sense.state === 'ACCEPTED')
				.sort((a, b) => a.displayOrder - b.displayOrder),
		};
	},
};

export const isLearner = import.meta.env.MODE === 'learner';
export const songSource = isLearner ? learnerSource : adminSongSource;
