import { Prisma } from '../generated/prisma/client';
import { randomUUID } from 'node:crypto';
import { DictionaryRepository } from './DictionaryRepository';
import {
	savedTokenRunSchema,
	songReviewSchema,
	songLevelDecisionSchema,
	translationAcceptanceSchema,
	timingOffsetDecisionSchema,
	reviewDecisionSchema,
	type SavedTokenRun,
} from '../contracts/token-run/review';
import { tokenRunResultSchema } from '../contracts/token-run/result';
import { ownerCorrectionSchema } from '../contracts/token-run/owner-correction';
import { sourceDigest } from '../pipelines/token-run/owner-corrections';
import { lexicalKey } from '../contracts/shared/lexical-key';
import { AdminTranslationRepository } from './AdminTranslationRepository';
export class AdminTokenRunRepository {
	constructor(private readonly dictionary: DictionaryRepository) {}
	async save(runId: string, sourceRevisionId: string, value: unknown) {
		const data = savedTokenRunSchema.parse(value);
		return this.dictionary.client.adminTokenRun.create({
			data: { id: runId, sourceRevisionId, snapshot: data as unknown as Prisma.InputJsonValue },
		});
	}
	async read(songId: string) {
		const db = this.dictionary.client;
		const song = await db.song.findUniqueOrThrow({
			where: { id: songId },
			include: { timingOffset: true },
		});
		const timingOffsetSeconds = song.timingOffset?.offsetSeconds ?? 0;
		const translation = await this.translation(songId);
		const run = await db.adminTokenRun.findFirst({
			where: { source: { songId } },
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			include: { source: true },
		});
		if (!run)
			return songReviewSchema.parse({
				songId,
				recordId: song.lrclibRecordId,
				title: song.title,
				level: song.level,
				timingOffsetSeconds,
				translation,
				runId: null,
				result: null,
				errors: [],
				occurrences: [],
				decisions: [],
			});
		const saved = savedTokenRunSchema.parse(run.snapshot);
		const corrections = await db.adminTokenCorrection.findMany({
			where: { sourceDigest: sourceDigest(run.source.lyrics) },
		});
		const excluded = new Set<string>();
		const words = [];
		const accepted = await this.dictionary.lookup(
			saved.result.words.filter((w) => w.state === 'REVIEW').map((w) => w.form),
		);
		for (const word of saved.result.words) {
			const occurrences = saved.occurrences.filter((o) =>
				word.occurrenceIds.includes(o.occurrenceId),
			);
			const foreign = occurrences.filter((o) =>
				corrections.some(
					(c) =>
						c.sourceStart === o.start && c.sourceEnd === o.end && c.action === 'FOREIGN_LANGUAGE',
				),
			);
			for (const o of foreign) excluded.add(o.occurrenceId);
			const remaining = occurrences.filter((o) => !excluded.has(o.occurrenceId));
			if (occurrences.length && !remaining.length) continue;
			let next = {
				...(accepted.get(word.form) ?? word),
				occurrenceIds: word.occurrenceIds.filter((id) => !excluded.has(id)),
			};
			const matches = remaining.map((o) =>
				corrections.find(
					(c) =>
						c.sourceStart === o.start &&
						c.sourceEnd === o.end &&
						c.action === 'CONTEXTUAL_COMPLETION',
				),
			);
			if (
				matches.length &&
				matches.every((c) => c?.targetForm && c.targetForm === matches[0]?.targetForm)
			) {
				const target = (await this.dictionary.lookup([matches[0]!.targetForm!])).get(
					matches[0]!.targetForm!,
				);
				if (target)
					next = {
						...target,
						form: word.form,
						standardForms: [matches[0]!.targetForm!],
						occurrenceIds: next.occurrenceIds,
						reasons: ['Owner-confirmed link for this song'],
					};
			}
			const names = remaining.map((o) =>
				corrections.find(
					(c) => c.sourceStart === o.start && c.sourceEnd === o.end && c.action === 'PROPER_NAME',
				),
			);
			if (names.length && names.every((c) => c && c.targetForm === names[0]!.targetForm)) {
				const lemma = names[0]!.targetForm ?? word.form;
				const name = {
					targetId: 'owner-name:' + lemma,
					lemma,
					partOfSpeech: 'NOUN' as const,
					kind: 'PROPER_NAME' as const,
					nameKind: 'OTHER' as const,
				};
				next = {
					...next,
					state: 'NAME',
					meanings: [],
					standardForms: [lemma],
					entries: [{ target: name, role: 'MATCHED', meanings: [], origin: 'NONE' }],
					decompositions: [],
					identities: [name],
					reasons: ['Owner-confirmed name for this song'],
					origin: 'NONE',
				};
			}
			words.push(next);
		}
		const counts = { ready: 0, names: 0, nonLexical: 0, review: 0, retry: 0 };
		for (const word of words) {
			const key = (
				{
					READY: 'ready',
					NAME: 'names',
					NON_LEXICAL: 'nonLexical',
					REVIEW: 'review',
					RETRY: 'retry',
				} as const
			)[word.state];
			counts[key]++;
		}
		const result = tokenRunResultSchema.parse({
			...saved.result,
			words,
			counts,
			excludedOccurrences: saved.result.excludedOccurrences + excluded.size,
			state: counts.review || counts.retry || saved.errors.length ? 'NEEDS_ATTENTION' : 'READY',
		});
		return songReviewSchema.parse({
			songId,
			title: song.title,
			level: song.level,
			timingOffsetSeconds,
			translation,
			recordId: song.lrclibRecordId,
			runId: run.id,
			result,
			errors: saved.errors,
			occurrences: saved.occurrences.map((o) => ({
				...o,
				text: run.source.lyrics.slice(o.sentenceStart, o.sentenceEnd),
				surface: run.source.lyrics.slice(o.start, o.end),
			})),
			decisions: corrections.map((c) => ({
				form: c.form,
				action: c.action,
				targetForm: c.targetForm,
			})),
		});
	}
	/** Status of the song's newest translation run, for the owner's publish decision. */
	private async translation(songId: string) {
		const latest = await new AdminTranslationRepository(this.dictionary.client).latestForSong(
			songId,
		);
		const run = latest?.run;
		if (!run) return null;
		return {
			runId: run.metadata.runId,
			status: run.result.status,
			flaggedSentences:
				run.result.status === 'FAILED'
					? 0
					: run.result.output.sentences.filter((s) => s.reviewFlags.length).length,
			accepted: latest.accepted,
		};
	}
	async acceptTranslation(songId: string, value: unknown) {
		const { runId } = translationAcceptanceSchema.parse(value);
		await new AdminTranslationRepository(this.dictionary.client).accept(songId, runId);
		return (await this.translation(songId))!;
	}
	async setLevel(songId: string, value: unknown) {
		const { level } = songLevelDecisionSchema.parse(value);
		await this.dictionary.client.song.update({ where: { id: songId }, data: { level } });
		return { level };
	}
	async setTimingOffset(songId: string, value: unknown) {
		const { offsetSeconds } = timingOffsetDecisionSchema.parse(value);
		const db = this.dictionary.client;
		if (offsetSeconds === 0) await db.adminTimingOffset.deleteMany({ where: { songId } });
		else
			await db.adminTimingOffset.upsert({
				where: { songId },
				create: { songId, offsetSeconds },
				update: { offsetSeconds },
			});
		return { offsetSeconds };
	}
	async decide(songId: string, value: unknown) {
		const decision = reviewDecisionSchema.parse(value);
		const review = await this.read(songId);
		if (review.runId !== decision.runId) throw Error('STALE_RUN');
		const word = review.result?.words.find((w) => w.form === decision.form);
		if (!word) throw Error('WORD_NOT_FOUND');
		const run = await this.dictionary.client.adminTokenRun.findUniqueOrThrow({
			where: { id: decision.runId },
			include: { source: true },
		});
		const target = decision.targetForm === null ? null : lexicalKey(decision.targetForm.trim());
		if (
			target &&
			decision.action === 'CONTEXTUAL_COMPLETION' &&
			!(await this.dictionary.lookup([target])).has(target)
		)
			throw Error('TARGET_NOT_READY');
		const rows = review.occurrences
			.filter((o) => word.occurrenceIds.includes(o.occurrenceId))
			.map((o) =>
				ownerCorrectionSchema.parse({
					id: randomUUID(),
					sourceDigest: sourceDigest(run.source.lyrics),
					sourceStart: o.start,
					sourceEnd: o.end,
					form: word.form,
					action: decision.action,
					targetForm: target,
				}),
			);
		if (!rows.length) throw Error('SOURCE_CONTEXT_UNAVAILABLE');
		await this.dictionary.client.$transaction(
			rows.map((row) =>
				this.dictionary.client.adminTokenCorrection.upsert({
					where: {
						sourceDigest_sourceStart_sourceEnd: {
							sourceDigest: row.sourceDigest,
							sourceStart: row.sourceStart,
							sourceEnd: row.sourceEnd,
						},
					},
					create: row,
					update: { action: row.action, targetForm: row.targetForm },
				}),
			),
		);
		return this.read(songId);
	}
	async list() {
		const songs = await this.dictionary.client.song.findMany({
			orderBy: { createdAt: 'desc' },
			take: 200,
		});
		const rows = [];
		for (const song of songs) {
			const r = await this.read(song.id);
			rows.push({
				songId: song.id,
				recordId: song.lrclibRecordId,
				title: song.title,
				runId: r.runId,
				status: r.result?.state ?? 'NO_SAVED_REVIEW',
				review: r.result?.counts.review ?? 0,
				retry: r.result?.counts.retry ?? 0,
			});
		}
		return rows;
	}
}
