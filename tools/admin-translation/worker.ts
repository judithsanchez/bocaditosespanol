export { requireLocalAdminRuntime } from '../../lib/config/admin-runtime';
import { requireLocalAdminRuntime } from '../../lib/config/admin-runtime';
import { randomUUID } from 'node:crypto';
import { createDictionaryClient } from '../../lib/database/client';
import { AdminTranslationRepository } from '../../lib/database/AdminTranslationRepository';
import { stableId } from '../../lib/database/identity';
import { lrclibSourceInput } from '../../lib/pipelines/song/lrclib';
import { prepareSource } from '../../lib/pipelines/song/source';
import { adminLyricRevisionSchema } from '../../lib/contracts/translation/admin-source';
import { adminTranslationRunSchema } from '../../lib/contracts/translation/admin-run';
import { translationInputSchema } from '../../lib/contracts/translation/input';
import { catalogueRecordSchema } from '../../lib/contracts/providers/lrclib/raw/catalogue-record';
import { LrclibSongRepository } from '../../lib/database/LrclibSongRepository';
import { resolve } from 'node:path';
import { TRANSLATION_PROMPT_VERSION } from '../../lib/ai/translation/prompt';
import { UsageLedger } from '../../lib/ai/usage';
import { type TranslationRunMetadata } from '../../lib/contracts/translation/run-metadata';
import { executeUserTranslation } from '../../lib/translation/translate-user';
import { LEARNER_TRANSLATION_MODEL } from '../../lib/translation/policy';
import { validateTranslationOutput } from '../../lib/translation/validate-output';

export async function prepare(root: string, recordId: number) {
	requireLocalAdminRuntime(root);
	if (!Number.isSafeInteger(recordId) || recordId < 1) throw Error('INVALID_RECORD_ID');
	const response = await fetch('https://lrclib.net/api/get/' + recordId, {
		signal: AbortSignal.timeout(20000),
		redirect: 'error',
	});
	if (!response.ok) throw Error('LYRIC_SOURCE_UNAVAILABLE');
	const record = catalogueRecordSchema.parse(await response.json());
	if (record.id !== recordId) throw Error('SOURCE_MISMATCH');
	const prepared = prepareSource(lrclibSourceInput(record).source);
	const client = createDictionaryClient(root);
	try {
		const song = await new LrclibSongRepository(client).save(record);
		const sentences = prepared.sentences.map((s) => ({
			sentenceId: s.sentenceId,
			start: s.start,
			end: s.end,
		}));
		const source = adminLyricRevisionSchema.parse({
			audience: 'ADMIN',
			revisionId: stableId(['admin-lyrics', song.id, prepared.text, sentences]),
			songId: song.id,
			createdAt: new Date().toISOString(),
			lyrics: prepared.text,
			sentences,
		});
		const input = translationInputSchema.parse({
			sentences: prepared.sentences.map((s) => ({ sentenceId: s.sentenceId, text: s.content })),
			context: { previousSentence: null, nextSentence: null },
			targetLanguage: 'en',
		});
		return { source, input };
	} finally {
		await client.$disconnect();
	}
}
/** Translate with the Claude Messages API, then persist the run (failed runs included). */
export async function translateAndSave(
	root: string,
	prepared: Awaited<ReturnType<typeof prepare>>,
) {
	requireLocalAdminRuntime(root);
	const started = performance.now();
	try {
		const { output, metadata } = await executeUserTranslation(prepared.input, {
			ledger: new UsageLedger(resolve(root, 'logs/claude')),
		});
		return save(root, prepared, { output, metadata });
	} catch (error) {
		const code = error instanceof Error ? error.message : '';
		return save(root, prepared, {
			failureCode:
				code === 'INCOMPLETE_OR_REFUSED'
					? 'REFUSED'
					: code === 'INVALID_OUTPUT'
						? 'INVALID_OUTPUT'
						: 'PROVIDER_UNAVAILABLE',
			metadata: {
				runId: randomUUID(),
				provider: 'Anthropic',
				tool: 'Messages API',
				model: LEARNER_TRANSLATION_MODEL,
				effort: 'medium',
				promptVersion: TRANSLATION_PROMPT_VERSION,
				schemaVersion: 'translation-v2',
				createdAt: new Date().toISOString(),
				durationMs: Math.round(performance.now() - started),
				usage: null,
				estimatedUsd: null,
			},
		});
	}
}
async function save(
	root: string,
	prepared: Awaited<ReturnType<typeof prepare>>,
	response: {
		output?: unknown;
		failureCode?: 'PROVIDER_UNAVAILABLE' | 'REFUSED' | 'INVALID_OUTPUT';
		metadata: TranslationRunMetadata;
	},
) {
	const parsed =
		response.output === undefined
			? null
			: validateTranslationOutput(prepared.input, response.output);
	const metadata = response.metadata;
	const result = parsed
		? {
				status: parsed.sentences.some(
					(s) =>
						s.reviewFlags.length ||
						!s.contextualTranslation?.trim() ||
						!s.literalTranslation?.trim(),
				)
					? 'NEEDS_REVIEW'
					: 'COMPLETE',
				output: parsed,
			}
		: { status: 'FAILED', failureCode: response.failureCode ?? 'PROVIDER_UNAVAILABLE' };
	const run = adminTranslationRunSchema.parse({
		audience: 'ADMIN',
		execution: 'API',
		sourceRevisionId: prepared.source.revisionId,
		requestedSentenceIds: prepared.input.sentences.map((s) => s.sentenceId),
		targetLanguage: 'en',
		metadata,
		result,
	});
	const client = createDictionaryClient(root);
	try {
		const repo = new AdminTranslationRepository(client);
		await repo.append(prepared.source, run);
		const persisted = await repo.read(run.metadata.runId);
		return {
			runId: persisted.run.metadata.runId,
			sourceRevisionId: persisted.source.revisionId,
			status: persisted.run.result.status,
			sentences: parsed?.sentences.length ?? 0,
			explanations: parsed?.sentences.filter((s) => s.contextExplanation).length ?? 0,
			flagged: parsed?.sentences.filter((s) => s.reviewFlags.length).length ?? 0,
			durationMs: metadata.durationMs,
			usage: metadata.usage,
			estimatedUsd: metadata.estimatedUsd,
		};
	} finally {
		await client.$disconnect();
	}
}

/** Reuse the immutable revision already selected by song processing. */
export function prepareSavedSource(row: {
	id: string;
	songId: string;
	createdAt: Date;
	lyrics: string;
	sentences: unknown;
}) {
	const source = adminLyricRevisionSchema.parse({
		audience: 'ADMIN',
		revisionId: row.id,
		songId: row.songId,
		createdAt: row.createdAt.toISOString(),
		lyrics: row.lyrics,
		sentences: row.sentences,
	});
	const input = translationInputSchema.parse({
		sentences: source.sentences.map((s) => ({
			sentenceId: s.sentenceId,
			text: source.lyrics.slice(s.start, s.end),
		})),
		context: { previousSentence: null, nextSentence: null },
		targetLanguage: 'en',
	});
	return { source, input };
}

export { translateUser } from '../../lib/translation/translate-user';
export { adminRuntimeSchema } from '../../lib/contracts/config/admin-runtime';
