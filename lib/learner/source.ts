import { createHash } from 'node:crypto';
import type { PrismaClient } from '../generated/prisma/client';
import { catalogueRecordSchema } from '../contracts/providers/lrclib/raw/catalogue-record';
import { learnerActivitySchema } from '../contracts/api/learner-activity';
import { lrclibSourceInput } from '../pipelines/song/lrclib';
import { prepareSource } from '../pipelines/song/source';
import { resolveWordLinks, wordLookupKey } from '../database/word-links';
import { LEARNER_TRANSLATION_VERSION } from '../translation/policy';
import { alignLyricTiming } from '../translation/align-timing';
export async function learnerSource(db: PrismaClient, songId: string, withWords = true) {
	// Explicit metadata projection: never load admin revisions, translations or snapshots.
	const song = await db.song.findUnique({
		where: { id: songId },
		select: { id: true, lrclibRecordId: true },
	});
	// The hosted source is fetched from LRCLIB; a video and synced timing are optional.
	if (!song?.lrclibRecordId) throw Error('SONG_NOT_AVAILABLE');
	const response = await fetch('https://lrclib.net/api/get/' + song.lrclibRecordId, {
		headers: { 'Cache-Control': 'no-store' },
		redirect: 'error',
		signal: AbortSignal.timeout(15000),
	});
	if (!response.ok) throw Error('LYRIC_SOURCE_UNAVAILABLE');
	const raw = await response.text();
	if (Buffer.byteLength(raw) > 200000) throw Error('SOURCE_TOO_LARGE');
	const record = catalogueRecordSchema.parse(JSON.parse(raw));
	if (record.id !== song.lrclibRecordId) throw Error('SOURCE_MISMATCH');
	const prepared = prepareSource(lrclibSourceInput(record).source);
	if (Buffer.byteLength(prepared.text) > 30000 || prepared.sentences.length > 300)
		throw Error('SOURCE_TOO_LARGE');
	const sourceKey = createHash('sha256')
		.update(JSON.stringify([songId, prepared.text, prepared.segmentationVersion]))
		.digest('hex');
	const links = withWords
		? await resolveWordLinks(
				db,
				prepared.occurrences.map((o) => o.surface),
			)
		: new Map();
	// One batched query for every linked entry's accepted meanings (popup fields only).
	const entryIds = [...new Set([...links.values()].flatMap((l) => l.entryIds as string[]))];
	const entries = entryIds.length
		? await db.dictionaryEntry.findMany({
				where: { id: { in: entryIds }, state: 'ACCEPTED' },
				select: {
					id: true,
					lemma: true,
					partOfSpeech: true,
					cognate: true,
					senses: {
						where: {
							state: 'ACCEPTED',
							deletedAt: null,
							translations: { some: { deletedAt: null } },
						},
						orderBy: { displayOrder: 'asc' },
						select: {
							translations: {
								where: { deletedAt: null },
								orderBy: { displayOrder: 'asc' },
								select: { text: true },
							},
						},
					},
				},
			})
		: [];
	return learnerActivitySchema.parse({
		audience: 'LEARNER',
		songId,
		sourceKey,
		translationVersion: LEARNER_TRANSLATION_VERSION,
		entries: entries.map((e) => ({
			id: e.id,
			lemma: e.lemma,
			partOfSpeech: e.partOfSpeech,
			cognate: e.cognate,
			senses: e.senses.map((s) => ({ englishTranslations: s.translations.map((t) => t.text) })),
		})),
		timing: alignLyricTiming(
			prepared.text,
			prepared.sentences.map((s) => ({ sentenceId: s.sentenceId, start: s.start, end: s.end })),
			record.syncedLyrics,
		),
		sentences: prepared.sentences.map((s) => ({
			sentenceId: s.sentenceId,
			content: s.content,
			translation: null,
			words: withWords
				? prepared.occurrences
						.filter((o) => o.sentenceId === s.sentenceId)
						.map((o) => {
							const link = links.get(wordLookupKey(o.surface));
							return {
								surface: o.surface,
								start: o.start,
								end: o.end,
								entryIds: link?.entryIds ?? [],
								associations: link?.associations ?? [],
								decompositions: link?.decompositions ?? [],
								level: link?.level ?? null,
							};
						})
				: [],
		})),
	});
}
