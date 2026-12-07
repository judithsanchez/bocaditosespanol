import type { PrismaClient } from '../generated/prisma/client';
import { VOCABULARY_LEVELS } from '../contracts/vocabulary/distribution';
import type { VocabularyEvidence } from '../contracts/vocabulary/evidence';
import type { ElelexService } from '../linguistics/ElelexService';
import { vocabularyTargetSchema } from '../contracts/vocabulary/target';

export type VocabularyLevel = (typeof VOCABULARY_LEVELS)[number];

/** CEFRLex convention: the first textbook level with any occurrence. Separate native rows
 * for the same lemma/POS are combined by taking the earliest such level. */
export function firstLevel(rows: VocabularyEvidence['rows']): VocabularyLevel | null {
	for (const level of VOCABULARY_LEVELS)
		if (rows.some((r) => r.distribution[level].normalizedFrequency > 0)) return level;
	return null;
}

/** Owner decision 2026-12-06: word levels come from ELELex only and never block processing.
 * Writes only changed values; returns null without writing when ELELex is unavailable. */
export async function assignWordLevels(db: PrismaClient, elelex: ElelexService) {
	const entries = await db.dictionaryEntry.findMany({
		select: {
			id: true,
			lemmaKey: true,
			partOfSpeech: true,
			level: true,
			analyses: { select: { form: { select: { spellingKey: true } } } },
		},
	});
	// ELELex sometimes lemmatizes differently (possessive `mi`, where the dictionary has `mío`),
	// so an entry's own analysed written forms with the same POS are a fallback.
	const candidates = (e: (typeof entries)[number]) =>
		[e.lemmaKey, ...e.analyses.map((a) => a.form.spellingKey)].map((lemma) =>
			JSON.stringify([lemma, e.partOfSpeech]),
		);
	const targets = [...new Set(entries.flatMap(candidates))].flatMap((key) => {
		const [lemma, partOfSpeech] = JSON.parse(key);
		const target = vocabularyTargetSchema.safeParse({ lemma, partOfSpeech });
		return target.success ? [target.data] : [];
	});
	const found = new Map<string, VocabularyLevel | null>();
	for (let i = 0; i < targets.length; i += 10000) {
		const report = await elelex.analyze(targets.slice(i, i + 10000));
		if (report.state !== 'AVAILABLE') return null;
		for (const e of report.entries)
			found.set(JSON.stringify([e.lemma, e.partOfSpeech]), firstLevel(e.rows));
	}
	const levelOf = (e: (typeof entries)[number]) => {
		const [lemma, ...forms] = candidates(e).map((k) => found.get(k) ?? null);
		if (lemma) return lemma;
		const known = forms.filter((l): l is VocabularyLevel => l !== null);
		return known.length
			? VOCABULARY_LEVELS[Math.min(...known.map((l) => VOCABULARY_LEVELS.indexOf(l)))]
			: null;
	};
	const changes = entries
		.map((e) => ({ id: e.id, before: e.level, after: levelOf(e) }))
		.filter((c) => c.before !== c.after);
	await db.$transaction(
		changes.map((c) =>
			db.dictionaryEntry.update({ where: { id: c.id }, data: { level: c.after } }),
		),
	);
	const counts = Object.fromEntries(
		[...VOCABULARY_LEVELS, 'none'].map((l) => [
			l,
			entries.filter((e) => (levelOf(e) ?? 'none') === l).length,
		]),
	);
	return { entries: entries.length, updated: changes.length, counts };
}
