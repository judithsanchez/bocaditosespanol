import { z } from 'zod/v4';
import { LEVEL_BANDS, type LevelBand } from '../../lib/contracts/song/level-band';
import type { WordLevel } from '../../lib/contracts/api/word-level';

// Owner decision 2026-12-06: the chosen level is kept in this browser for about 3 months.
const key = 'bocaditos:level:1';
const TTL_MS = 90 * 86400000;
const savedSchema = z
	.object({ level: z.enum(LEVEL_BANDS), expiresAt: z.string().datetime() })
	.strict();

// Applies for this page session even when browser storage is blocked.
let session: LevelBand | null | undefined;
function storage() {
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
export function readLevel(): LevelBand | null {
	if (session !== undefined) return session;
	const store = storage();
	try {
		const raw = store?.getItem(key);
		if (!raw) return null;
		const saved = savedSchema.parse(JSON.parse(raw));
		if (Date.now() >= Date.parse(saved.expiresAt)) throw Error('EXPIRED');
		return saved.level;
	} catch {
		store?.removeItem(key);
		return null;
	}
}
export function saveLevel(level: LevelBand | null) {
	session = level;
	try {
		if (!level) return storage()?.removeItem(key);
		storage()?.setItem(
			key,
			JSON.stringify({ level, expiresAt: new Date(Date.now() + TTL_MS).toISOString() }),
		);
	} catch {
		// Storage may be full or blocked; the choice still applies for this page session.
	}
}
export const bandLabel: Record<LevelBand, string> = { A: 'A1–A2', B: 'B1–B2', C: 'C1–C2' };

/** Highlight words at or above the learner's band; their own band is still being learned.
 * Unknown word levels and an unchosen learner level always highlight. */
export function isHighlighted(word: WordLevel, learner: LevelBand | null) {
	if (!learner || !word) return true;
	return LEVEL_BANDS.indexOf(word[0] as LevelBand) >= LEVEL_BANDS.indexOf(learner);
}
