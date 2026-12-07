import {
	userTranslationResultSchema,
	type UserTranslationResult,
} from '../../lib/contracts/translation/user-result';
import { userTranslationCacheSchema } from '../../lib/contracts/translation/user-cache';
import { LEARNER_CACHE_TTL_MS } from '../../lib/translation/policy';
import type { LearnerActivity } from '../../lib/contracts/api/learner-activity';
const prefix = 'bocaditos:translation:';
const maxEntries = 12;
function key(activity: LearnerActivity) {
	return prefix + activity.songId + ':' + activity.sourceKey + ':' + activity.translationVersion;
}
function storage() {
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
function matches(result: UserTranslationResult, activity: LearnerActivity) {
	return (
		result.songId === activity.songId &&
		result.displayScope === 'WHOLE_SONG' &&
		result.output.sentences.length === activity.sentences.length &&
		result.output.sentences.every((s, i) => s.sentenceId === activity.sentences[i].sentenceId)
	);
}
export function readTranslation(activity: LearnerActivity): UserTranslationResult | null {
	try {
		const store = storage();
		const raw = store?.getItem(key(activity));
		if (!raw) return null;
		const cache = userTranslationCacheSchema.parse(JSON.parse(raw));
		const now = Date.now();
		if (
			now < Date.parse(cache.cachedAt) ||
			now >= Date.parse(cache.expiresAt) ||
			Date.parse(cache.expiresAt) - Date.parse(cache.cachedAt) > LEARNER_CACHE_TTL_MS ||
			!matches(cache.result, activity)
		) {
			store?.removeItem(key(activity));
			return null;
		}
		return cache.result;
	} catch {
		return null;
	}
}
export function saveTranslation(activity: LearnerActivity, value: unknown) {
	const result = userTranslationResultSchema.parse(value);
	if (!matches(result, activity)) throw Error('TRANSLATION_SOURCE_MISMATCH');
	try {
		const store = storage();
		if (!store) return;
		const now = Date.now();
		const entries: { key: string; at: number }[] = [];
		for (let i = 0; i < store.length; i++) {
			const k = store.key(i);
			if (!k?.startsWith(prefix)) continue;
			try {
				const c = userTranslationCacheSchema.parse(JSON.parse(store.getItem(k)!));
				entries.push({ key: k, at: Date.parse(c.expiresAt) <= now ? 0 : Date.parse(c.cachedAt) });
			} catch {
				entries.push({ key: k, at: 0 });
			}
		}
		for (const e of entries.filter((e) => !e.at)) store.removeItem(e.key);
		const live = entries.filter((e) => e.at && e.key !== key(activity)).sort((a, b) => a.at - b.at);
		while (live.length >= maxEntries) store.removeItem(live.shift()!.key);
		const envelope = userTranslationCacheSchema.parse({
			cacheVersion: 2,
			cachedAt: new Date(now).toISOString(),
			expiresAt: new Date(now + LEARNER_CACHE_TTL_MS).toISOString(),
			result,
		});
		store.setItem(key(activity), JSON.stringify(envelope));
	} catch {
		/* Storage disabled/full: the in-memory result still works. */
	}
}
