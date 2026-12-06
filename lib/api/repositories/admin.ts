import { savedTokenRunSchema } from '../../contracts/token-run/review';
import { lyricTimingSchema } from '../../contracts/translation/lyric-timing';
import type { PrismaClient } from '../../generated/prisma/client';
import type { PageQuery } from '../../contracts/api/pagination';
import type { DictionaryQuery } from '../../contracts/api/dictionary-query';
import type { AdminActivityQuery } from '../../contracts/api/admin-activity';
import { adminLyricRevisionSchema } from '../../contracts/translation/admin-source';
import {
	adminTranslationRunSchema,
	type AdminTranslationRun,
} from '../../contracts/translation/admin-run';
import { AdminTranslationRepository } from '../../database/AdminTranslationRepository';
import { writtenTokens } from '../../pipelines/song/tokenization';
import { lexicalKey } from '../../contracts/shared/lexical-key';
import { after, keyset, page } from '../pagination';
import { ReadApiError, notFound } from '../errors';
import { SongReads } from './songs';
import { resolveWordLinks, wordLookupKey } from '../../database/word-links';
import type { WordAssociation } from '../../contracts/api/word-association';
export class AdminReads {
	constructor(private readonly db: PrismaClient) {}
	async dashboard() {
		const counts = await this.db.$transaction(
			[
				this.db.song.count(),
				this.db.dictionaryEntry.count(),
				this.db.sense.count(),
				this.db.writtenForm.count(),
				this.db.formAnalysis.count(),
				this.db.dictionaryEntry.count({ where: { state: 'CANDIDATE' } }),
				this.db.sense.count({ where: { state: 'CANDIDATE' } }),
				this.db.recoveryProposal.count({ where: { state: 'CANDIDATE' } }),
				this.db.adminTranslationRun.count(),
			],
			{ isolationLevel: 'RepeatableRead' },
		);
		return Object.fromEntries(
			[
				'songs',
				'entries',
				'senses',
				'forms',
				'analyses',
				'candidateEntries',
				'candidateSenses',
				'candidateProposals',
				'translationRuns',
			].map((k, i) => [k, counts[i]]),
		);
	}
	async senseReview(q: DictionaryQuery & { state?: 'CANDIDATE' | 'ACCEPTED' | 'REJECTED' }) {
		const rows = await this.db.sense.findMany({
			where: {
				...after(q),
				state: q.state ?? 'CANDIDATE',
				deletedAt: null,
				translations: { some: { deletedAt: null } },
				entry: {
					...(q.q ? { lemmaKey: { contains: lexicalKey(q.q) } } : {}),
					...(q.partOfSpeech ? { partOfSpeech: q.partOfSpeech } : {}),
				},
			},
			...keyset(q),
			include: {
				entry: {
					select: { id: true, lemma: true, partOfSpeech: true, homographIndex: true, state: true },
				},
				translations: { where: { deletedAt: null }, orderBy: { displayOrder: 'asc' } },
			},
		});
		return page(
			rows.map((r) => ({
				id: r.id,
				entryId: r.entryId,
				state: r.state,
				meaningKind: r.meaningKind,
				englishTranslations: r.translations.map((t) => t.text),
				entry: r.entry,
			})),
			q,
		);
	}

	async proposals(q: DictionaryQuery & { state?: 'CANDIDATE' | 'ACCEPTED' | 'REJECTED' }) {
		const rows = await this.db.recoveryProposal.findMany({
			where: {
				...after(q),
				...(q.state ? { state: q.state } : {}),
				...(q.partOfSpeech ? { partOfSpeech: q.partOfSpeech } : {}),
				...(q.q
					? {
							OR: [
								{ spelling: { contains: lexicalKey(q.q) } },
								{ lemma: { contains: lexicalKey(q.q) } },
							],
						}
					: {}),
			},
			...keyset(q),
		});
		return page(
			rows.map(({ contextKey, ...r }) => ({ ...r, createdAt: r.createdAt.toISOString() })),
			q,
		);
	}
	async sources(songId: string, q: PageQuery) {
		await new SongReads(this.db, true).require(songId);
		const rows = await this.db.adminLyricRevision.findMany({
			where: { songId, ...after(q) },
			...keyset(q),
			include: { _count: { select: { runs: true } } },
		});
		return page(
			rows.map((r) => {
				const source = this.parseSource(r);
				return {
					id: r.id,
					songId,
					createdAt: r.createdAt.toISOString(),
					sentenceCount: source.sentences.length,
					translationRunCount: r._count.runs,
				};
			}),
			q,
		);
	}
	private parseSource(r: {
		id: string;
		songId: string;
		createdAt: Date;
		lyrics: string;
		sentences: unknown;
	}) {
		return adminLyricRevisionSchema.parse({
			audience: 'ADMIN',
			revisionId: r.id,
			songId: r.songId,
			createdAt: r.createdAt.toISOString(),
			lyrics: r.lyrics,
			sentences: r.sentences,
		});
	}
	async source(id: string) {
		const r = await this.db.adminLyricRevision.findUnique({ where: { id } });
		if (!r) notFound();
		return this.parseSource(r);
	}
	async translations(songId: string, q: PageQuery) {
		await new SongReads(this.db, true).require(songId);
		const rows = await this.db.adminTranslationRun.findMany({
			where: { source: { songId }, ...after(q) },
			...keyset(q),
		});
		return page(
			rows.map((r) => {
				const run = adminTranslationRunSchema.parse(r.snapshot);
				const sentences = run.result.status === 'FAILED' ? [] : run.result.output.sentences;
				return {
					id: r.id,
					sourceRevisionId: r.sourceRevisionId,
					metadata: run.metadata,
					status: run.result.status,
					sentenceCount: sentences.length,
					explanationCount: sentences.filter((s) => s.contextExplanation !== null).length,
					flaggedSentenceCount: sentences.filter((s) => s.reviewFlags.length).length,
				};
			}),
			q,
		);
	}
	async translation(id: string) {
		const r = await this.db.adminTranslationRun.findUnique({ where: { id }, select: { id: true } });
		if (!r) notFound();
		return new AdminTranslationRepository(this.db).read(id);
	}
	async activity(songId: string, q: AdminActivityQuery) {
		await new SongReads(this.db, true).require(songId);
		let run: AdminTranslationRun | null = null;
		let source;
		if (q.runId) {
			const saved = await this.translation(q.runId);
			if (
				saved.source.songId !== songId ||
				(q.sourceRevisionId && q.sourceRevisionId !== saved.source.revisionId)
			)
				notFound();
			source = saved.source;
			run = saved.run;
		} else {
			const r = await this.db.adminLyricRevision.findFirst({
				where: { songId, ...(q.sourceRevisionId ? { id: q.sourceRevisionId } : {}) },
				orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			});
			if (!r) {
				if (q.sourceRevisionId) notFound();
				throw new ReadApiError(409, 'NOT_READY', 'This song has no saved lyric revision.');
			}
			source = this.parseSource(r);
			const latest = await this.db.adminTranslationRun.findFirst({
				where: { sourceRevisionId: r.id },
				orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
				select: { id: true },
			});
			if (latest) run = (await new AdminTranslationRepository(this.db).read(latest.id)).run;
		}
		const timingRow = await this.db.adminLyricTiming.findUnique({
			where: { sourceRevisionId: source.revisionId },
		});
		const timing = timingRow ? lyricTimingSchema.parse(timingRow.snapshot) : null;
		const translations = new Map(
			run && run.result.status !== 'FAILED'
				? run.result.output.sentences.map((s) => [s.sentenceId, s])
				: [],
		);
		const tokenRun = await this.db.adminTokenRun.findFirst({
			where: { sourceRevisionId: source.revisionId },
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
		});
		const savedTokens = tokenRun ? savedTokenRunSchema.parse(tokenRun.snapshot) : null;
		const sentences = source.sentences.slice(q.offset, q.offset + q.limit).map((s) => {
			const content = source.lyrics.slice(s.start, s.end);
			return {
				sentenceId: s.sentenceId,
				content,
				sourceStart: s.start,
				sourceEnd: s.end,
				translation: translations.get(s.sentenceId) ?? null,
				words: writtenTokens(content).map((t) => ({
					recordedToken:
						savedTokens?.result.words.find((w) =>
							w.occurrenceIds.some((id) =>
								savedTokens.occurrences.some(
									(o) =>
										o.occurrenceId === id &&
										o.start === s.start + t.start &&
										o.end === s.start + t.end,
								),
							),
						) ?? null,
					surface: t.surface,
					start: t.start,
					end: t.end,
					lookupForm: lexicalKey(t.surface),
					entryIds: [] as string[],
					associations: [] as WordAssociation[],
				})),
			};
		});
		const lookup = await resolveWordLinks(
			this.db,
			sentences.flatMap((s) => s.words.map((w) => w.surface)),
			true,
		);
		const componentLemmas = [
			...new Set(
				sentences.flatMap((s) =>
					s.words.flatMap(
						(w) => w.recordedToken?.decompositions.flatMap((d) => d.map((p) => p.lemma)) ?? [],
					),
				),
			),
		];
		const componentEntries = componentLemmas.length
			? await this.db.dictionaryEntry.findMany({
					where: { state: 'ACCEPTED', lemmaKey: { in: componentLemmas } },
					select: { id: true, lemma: true, partOfSpeech: true },
				})
			: [];
		for (const sentence of sentences)
			for (const word of sentence.words) {
				const links = lookup.get(wordLookupKey(word.surface))!;
				word.entryIds = [
					...new Set([
						...links.entryIds,
						...componentEntries
							.filter((e) =>
								word.recordedToken?.decompositions.some((d) =>
									d.some((p) => p.lemma === e.lemma && p.partOfSpeech === e.partOfSpeech),
								),
							)
							.map((e) => e.id),
					]),
				];
				word.associations = links.associations;
			}
		return {
			audience: 'ADMIN',
			timing,
			songId,
			sourceRevisionId: source.revisionId,
			runId: run?.metadata.runId ?? null,
			translationStatus: run?.result.status ?? 'NOT_RUN',
			totalSentences: source.sentences.length,
			offset: q.offset,
			nextOffset:
				q.offset + sentences.length < source.sentences.length ? q.offset + sentences.length : null,
			sentences,
		};
	}
}
