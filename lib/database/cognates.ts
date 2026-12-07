import type { PrismaClient } from '../generated/prisma/client';
import type { EnglishVocabularyService } from '../linguistics/EnglishVocabularyService';
import type { PartOfSpeech } from '../contracts/grammar/part-of-speech';
import { lexicalKey } from '../contracts/shared/lexical-key';

import type { CognateReview, CognateValue as Cognate } from '../contracts/token-run/cognate-review';

// Rules: owner decision 2026-12-07 (cognate flag). Spelling similarity only; no AI or network.
const COGNATE = 0.78;
const FALSE_FRIEND = 0.85;
const MAYBE = 0.62;
const MIN_ENGLISH_DOCUMENTS = 3;
const FUNCTION_POS = new Set([
	'PRONOUN',
	'PREPOSITION',
	'ARTICLE',
	'CONJUNCTION',
	'DETERMINER',
	'INTERJECTION',
	'NUMERAL',
]);

const plain = (s: string) =>
	s.toLowerCase().replace(/ñ/g, 'n').normalize('NFD').replace(/\p{M}/gu, '');

/** Evens out spelling conventions shared by both languages. */
const skeleton = (s: string) =>
	(
		[
			['ph', 'f'],
			['th', 't'],
			['ch', 'c'],
			['y', 'i'],
			['k', 'c'],
			['qu', 'c'],
			['z', 's'],
		] as const
	)
		.reduce((w, [a, b]) => w.replaceAll(a, b), plain(s))
		.replace(/(.)\1+/g, '$1');

// Spanish ending -> English ending, longest first.
const SUFFIXES: Array<[string, string]> = [
	['ciones', 'tions'],
	['cion', 'tion'],
	['mente', 'li'],
	['idad', 'iti'],
	['edad', 'eti'],
	['dad', 'ti'],
	['tad', 'ti'],
	['oso', 'ous'],
	['osa', 'ous'],
	['ico', 'ic'],
	['ica', 'ic'],
	['ivo', 'ive'],
	['iva', 'ive'],
	['ario', 'ari'],
	['aria', 'ari'],
	['eria', 'eri'],
	['ia', 'i'],
	['encia', 'ence'],
	['ancia', 'ance'],
	['ente', 'ent'],
	['ante', 'ant'],
	['ismo', 'ism'],
	['ista', 'ist'],
	['izar', 'ise'],
	['ificar', 'ifi'],
	['ado', 'ed'],
	['ada', 'ed'],
	['ido', 'ed'],
	['ida', 'ed'],
	['ar', ''],
	['er', ''],
	['ir', ''],
	['os', ''],
	['as', ''],
	['o', ''],
	['a', ''],
	['e', ''],
];

const spanishVariants = (word: string, minStem: number) => {
	const w = plain(word);
	return new Set([
		skeleton(w),
		...SUFFIXES.filter(([es]) => w.endsWith(es) && w.length - es.length >= minStem).map(
			([es, en]) => skeleton(w.slice(0, -es.length) + en),
		),
	]);
};

const englishVariants = (word: string, suffixes: string[], minStem: number) => {
	const w = skeleton(word);
	return new Set([
		w,
		...suffixes
			.filter((x) => w.endsWith(x) && w.length - x.length >= minStem)
			.map((x) => w.slice(0, -x.length)),
	]);
};

function distance(a: string, b: string) {
	let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		const cur = [i];
		for (let j = 1; j <= b.length; j++)
			cur.push(
				Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)),
			);
		prev = cur;
	}
	return prev[b.length];
}
const ratio = (a: string, b: string) => 1 - distance(a, b) / Math.max(a.length, b.length);

/** Loose: also accepts one word being the stem of the other (músic-o ~ music-ian). */
function similarity(spanish: string, english: string) {
	let best = 0;
	for (const a of spanishVariants(spanish, 3))
		for (const b of englishVariants(english, ['e', 's', 'ed', 'ing', 'ian', 'al'], 3)) {
			if (Math.min(a.length, b.length) < 3) continue;
			best = Math.max(best, ratio(a, b));
			const [short, long] = a.length <= b.length ? [a, b] : [b, a];
			if (short.length >= 5 && long.startsWith(short)) best = Math.max(best, 0.9);
		}
	return best;
}

/** Strict, for false friends: whole-word look-alikes of similar length only. */
function lookalike(spanish: string, english: string) {
	let best = 0;
	for (const a of spanishVariants(spanish, 5))
		for (const b of englishVariants(english, ['e', 's', 'ed'], 5))
			if (Math.abs(a.length - b.length) <= 2) best = Math.max(best, ratio(a, b));
	return best;
}

/** English words of the word's own translations; glosses pointing at another Spanish word are skipped. */
function translationWords(translations: string[]) {
	const words = new Set<string>();
	for (const t of translations) {
		const lower = t.toLowerCase();
		if (/\b(diminutive|augmentative|plural|form) of\b/.test(lower)) continue;
		for (let part of lower.replace(/\(.*?\)/g, ' ').split(/[,;/]/)) {
			part = part.trim().replace(/^(to|a|an|the)\s+/, '');
			if (!part) continue;
			words.add(part);
			for (const w of part.match(/[a-z]+/g) ?? []) if (w.length >= 4) words.add(w);
		}
	}
	return words;
}

export type CognateCheck =
	| { verdict: Cognate; english: string | null }
	| { verdict: 'REVIEW_FALSE_FRIEND' | 'REVIEW_MAYBE'; english: string }
	| { verdict: 'NO_TRANSLATION'; english: null };

export function checkCognate(
	lemma: string,
	partOfSpeech: PartOfSpeech,
	translations: string[],
	english: { all: Set<string>; byPrefix: Map<string, string[]> },
): CognateCheck {
	const own = translationWords(translations);
	if (!own.size) return { verdict: 'NO_TRANSLATION', english: null };
	if (plain(lemma).length < 3) return { verdict: 'NONE', english: null };
	let best = { score: 0, word: '' };
	for (const w of own) {
		const score = similarity(lemma, w);
		if (score > best.score) best = { score, word: w };
	}
	if (best.score >= COGNATE) return { verdict: 'COGNATE', english: best.word };
	const maybe: CognateCheck =
		best.score >= MAYBE
			? { verdict: 'REVIEW_MAYBE', english: best.word }
			: { verdict: 'NONE', english: null };
	if (FUNCTION_POS.has(partOfSpeech) || plain(lemma).length < 5) return maybe;
	let false_ = { score: 0, word: '' };
	for (const w of english.byPrefix.get(skeleton(lemma).slice(0, 2)) ?? []) {
		if (own.has(w) || Math.abs(w.length - lemma.length) > 4) continue;
		const score = lookalike(lemma, w);
		if (score > false_.score) false_ = { score, word: w };
	}
	if (false_.score >= FALSE_FRIEND) return { verdict: 'REVIEW_FALSE_FRIEND', english: false_.word };
	return maybe;
}

/** Checks every unchecked word without writing; null when EFLLex is unavailable. */
async function checkUnchecked(db: PrismaClient, efllex: EnglishVocabularyService) {
	const common = await efllex.commonWords(MIN_ENGLISH_DOCUMENTS);
	if (!common) return null;
	const all = new Set([...common].filter((w) => /^[a-z]{4,}$/.test(w)));
	const byPrefix = new Map<string, string[]>();
	for (const w of all) {
		const k = skeleton(w).slice(0, 2);
		byPrefix.set(k, [...(byPrefix.get(k) ?? []), w]);
	}
	const entries = await db.dictionaryEntry.findMany({
		where: { cognate: null },
		select: {
			id: true,
			lemma: true,
			partOfSpeech: true,
			senses: {
				where: { state: 'ACCEPTED', deletedAt: null },
				select: {
					translations: { where: { deletedAt: null, language: 'en' }, select: { text: true } },
				},
			},
		},
	});
	return entries.map((e) => {
		const translations = e.senses.flatMap((s) => s.translations.map((t) => t.text));
		return {
			entry: e,
			translations,
			check: checkCognate(e.lemma, e.partOfSpeech, translations, { all, byPrefix }),
		};
	});
}

/** Fills only unchecked words: COGNATE and NONE automatically. False-friend and uncertain
 * candidates stay null and are returned for owner review. Returns null when EFLLex is unavailable. */
export async function assignCognates(db: PrismaClient, efllex: EnglishVocabularyService) {
	const checks = await checkUnchecked(db, efllex);
	if (!checks) return null;
	const writes = checks.flatMap(({ entry, check }) =>
		check.verdict === 'COGNATE' || check.verdict === 'NONE'
			? [{ id: entry.id, cognate: check.verdict }]
			: [],
	);
	await db.$transaction(
		writes.map((w) =>
			db.dictionaryEntry.update({
				where: { id: w.id, cognate: null },
				data: { cognate: w.cognate },
			}),
		),
	);
	const review = (verdict: CognateCheck['verdict']) =>
		checks
			.filter((c) => c.check.verdict === verdict)
			.map((c) => `${c.entry.lemma}:${c.entry.partOfSpeech} ~ ${c.check.english}`);
	const count = (verdict: CognateCheck['verdict']) =>
		checks.filter((c) => c.check.verdict === verdict).length;
	return {
		unchecked: checks.length,
		written: { COGNATE: count('COGNATE'), NONE: count('NONE') },
		leftUnchecked: { NO_TRANSLATION: count('NO_TRANSLATION') },
		reviewFalseFriends: review('REVIEW_FALSE_FRIEND'),
		reviewMaybe: review('REVIEW_MAYBE'),
	};
}

/** Owner decision for one word (all homographs of that lemma/POS); overwrites any earlier value. */
export async function setCognate(
	db: PrismaClient,
	lemma: string,
	partOfSpeech: PartOfSpeech,
	cognate: Cognate,
) {
	const { count } = await db.dictionaryEntry.updateMany({
		where: { lemmaKey: lexicalKey(lemma), partOfSpeech },
		data: { cognate },
	});
	return count;
}

/** Words the filler left for the owner: false-friend candidates first, then weak matches. */
export async function reviewCognates(
	db: PrismaClient,
	efllex: EnglishVocabularyService,
): Promise<CognateReview | null> {
	const checks = await checkUnchecked(db, efllex);
	if (!checks) return null;
	const items = checks.flatMap(({ entry, translations, check }) =>
		check.verdict === 'REVIEW_FALSE_FRIEND' || check.verdict === 'REVIEW_MAYBE'
			? [
					{
						entryId: entry.id,
						lemma: entry.lemma,
						partOfSpeech: entry.partOfSpeech,
						kind:
							check.verdict === 'REVIEW_FALSE_FRIEND'
								? ('FALSE_FRIEND' as const)
								: ('MAYBE' as const),
						english: check.english,
						translations,
					},
				]
			: [],
	);
	items.sort((a, b) => a.kind.localeCompare(b.kind) || a.lemma.localeCompare(b.lemma, 'es'));
	return { items };
}

/** Owner decision for one entry from the admin review; overwrites any earlier value. */
export async function decideCognate(db: PrismaClient, entryId: string, cognate: Cognate) {
	await db.dictionaryEntry.update({ where: { id: entryId }, data: { cognate } });
}
