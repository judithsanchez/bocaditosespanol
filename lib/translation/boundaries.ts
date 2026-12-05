import { adminLyricRevisionSchema } from '../contracts/translation/admin-source';
import { adminTranslationRunSchema } from '../contracts/translation/admin-run';
import { userTranslationResultSchema } from '../contracts/translation/user-result';
import { userTranslationCacheSchema } from '../contracts/translation/user-cache';

/** Validate both records together before a future append-only admin write. Not authorization. */
export function validateAdminTranslationWrite(sourceValue: unknown, runValue: unknown) {
	const source = adminLyricRevisionSchema.parse(sourceValue);
	const run = adminTranslationRunSchema.parse(runValue);
	const ids = new Set(source.sentences.map((sentence) => sentence.sentenceId));
	if (
		run.sourceRevisionId !== source.revisionId ||
		run.requestedSentenceIds.some((id) => !ids.has(id))
	) {
		throw new Error('Admin translation does not reference the supplied lyric revision');
	}
	return { source, run };
}

/** Strict user contract rejects admin records and extra lyric/history fields. */
export function projectUserTranslation(value: unknown) {
	return userTranslationResultSchema.parse(value);
}

/** Pure cache projection; host supplies policy and browser storage. */
export function createUserTranslationCache(value: unknown, cachedAt: string, expiresAt: string) {
	return userTranslationCacheSchema.parse({
		cacheVersion: 1,
		cachedAt,
		expiresAt,
		result: projectUserTranslation(value),
	});
}

export function readUserTranslationCache(serialized: string, now: Date) {
	if (!Number.isFinite(now.getTime())) return null;
	try {
		const cache = userTranslationCacheSchema.parse(JSON.parse(serialized));
		if (now.getTime() < Date.parse(cache.cachedAt) || now.getTime() >= Date.parse(cache.expiresAt))
			return null;
		return cache.result;
	} catch {
		return null;
	}
}

/** Explicit Prisma-shaped create data; no raw provider fields can enter a write. */
export function projectAdminTranslationWrite(sourceValue: unknown, runValue: unknown) {
	const { source, run } = validateAdminTranslationWrite(sourceValue, runValue);
	return {
		source: {
			id: source.revisionId,
			songId: source.songId,
			createdAt: new Date(source.createdAt),
			lyrics: source.lyrics,
			sentences: source.sentences,
		},
		run: {
			id: run.metadata.runId,
			sourceRevisionId: run.sourceRevisionId,
			createdAt: new Date(run.metadata.createdAt),
			targetLanguage: run.targetLanguage,
			snapshot: run,
		},
	};
}
