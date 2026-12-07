import type { PrismaClient } from '../generated/prisma/client';
import { learnerActivitySchema, type LearnerActivity } from '../contracts/api/learner-activity';
import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import { lyricTimingSchema } from '../contracts/translation/lyric-timing';
import { AdminTranslationRepository, publishableRun } from '../database/AdminTranslationRepository';
import { resolveWordLinks, wordLookupKey } from '../database/word-links';
import { writtenTokens } from '../pipelines/song/tokenization';
/**
 * Local only (owner decision 2026-12-07): builds the learner copy of a song from saved admin
 * data: the newest lyric revision, its timing, accepted word links and meanings, and the
 * newest translation run when it is COMPLETE or accepted by the owner. sync:learner writes the
 * result to the hosted database; hosted requests never run this. Null when the song has no
 * saved lyric revision.
 */
export async function publishedActivity(
	db: PrismaClient,
	songId: string,
): Promise<LearnerActivity | null> {
	const latest = await new AdminTranslationRepository(db).latestForSong(songId);
	if (!latest) return null;
	const stored = await db.adminLyricRevision.findUniqueOrThrow({
		where: { id: latest.revisionId },
		include: { timing: true },
	});
	const source = adminLyricRevisionSchema.parse({
		audience: 'ADMIN',
		revisionId: stored.id,
		songId: stored.songId,
		createdAt: stored.createdAt.toISOString(),
		lyrics: stored.lyrics,
		sentences: stored.sentences,
	});
	const output = publishableRun(latest);
	const translations = new Map(output?.sentences.map((s) => [s.sentenceId, s]) ?? []);
	const sentences = source.sentences.map((s) => {
		const content = source.lyrics.slice(s.start, s.end);
		return { sentenceId: s.sentenceId, content, tokens: writtenTokens(content) };
	});
	// Learner mode: accepted links only, never candidates or unaccepted entries.
	const links = await resolveWordLinks(
		db,
		sentences.flatMap((s) => s.tokens.map((t) => t.surface)),
	);
	// Accepted meanings for every linked entry (popup fields only).
	const entryIds = [...new Set([...links.values()].flatMap((l) => l.entryIds))];
	const entries = entryIds.length
		? await db.dictionaryEntry.findMany({
				where: { id: { in: entryIds }, state: 'ACCEPTED' },
				orderBy: { id: 'asc' },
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
		timing: stored.timing ? lyricTimingSchema.parse(stored.timing.snapshot) : null,
		entries: entries.map((e) => ({
			id: e.id,
			lemma: e.lemma,
			partOfSpeech: e.partOfSpeech,
			cognate: e.cognate,
			senses: e.senses.map((s) => ({ englishTranslations: s.translations.map((t) => t.text) })),
		})),
		sentences: sentences.map((s) => ({
			sentenceId: s.sentenceId,
			content: s.content,
			translation: translations.get(s.sentenceId) ?? null,
			words: s.tokens.map((t) => {
				const link = links.get(wordLookupKey(t.surface));
				return {
					surface: t.surface,
					start: t.start,
					end: t.end,
					entryIds: link?.entryIds ?? [],
					associations: link?.associations ?? [],
					decompositions: link?.decompositions ?? [],
					level: link?.level ?? null,
				};
			}),
		})),
	});
}
