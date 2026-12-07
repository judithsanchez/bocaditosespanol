import type { PrismaClient } from '../generated/prisma/client';
import type { EnglishVocabularyService } from '../linguistics/EnglishVocabularyService';
import type { CognetService } from '../linguistics/CognetService';
import type { Cognate } from '../contracts/vocabulary/cognate';

// Rules: owner decision 2026-12-07 (cognate flag, revised). Decided by code only, no AI or
// network: CogNet says the words share origin and meaning; spelling says a learner can see it.
const NEAR_IDENTICAL = 0.85; // spelling: obvious even without CogNet (nacional ~ national)
const LOOKS_ALIKE = 0.78; // spelling: a learner recognises the word
const PARTLY_ALIKE = 0.5; // spelling: recognisable only with help
// False friends compare plain spellings, not suffix-swapped forms (salado is not "salad").
const FALSE_FRIEND = 0.9; // mayor ~ mayor, revolver ~ revolver
const FALSE_FRIEND_UNSURE = 0.75; // contestar ~ contest, recordar ~ record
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

export type CognateVerdict = { cognate: Cognate; english: string | null; reason: string };
/** `known`: real English words (EFLLex or CogNet). `byPrefix`: common EFLLex words for
 * the false-friend check. */
type English = { known: Set<string>; byPrefix: Map<string, string[]> };

/** One word's flag. `senses` are English translations per accepted sense, main meaning first.
 * Null when there is no translation to compare. */
export function classifyCognate(
	lemma: string,
	partOfSpeech: string,
	senses: string[][],
	cognet: Set<string>,
	english: English,
): CognateVerdict | null {
	const all = translationWords(senses.flat());
	if (!all.size) return null;
	if (FUNCTION_POS.has(partOfSpeech) || plain(lemma).length < 3)
		return { cognate: 'NONE', english: null, reason: 'function word or too short' };
	// Only the main meaning counts: mano is "hand", not the grinding stone "mano".
	const main = [...translationWords(senses[0] ?? [])];
	const scored = main
		.map((word) => ({ word, score: similarity(lemma, word), related: cognet.has(word) }))
		.sort((a, b) => b.score - a.score);
	const related = scored.find((w) => w.related);
	if (related && related.score >= LOOKS_ALIKE)
		return { cognate: 'COGNATE', english: related.word, reason: 'CogNet and spelling' };
	// Without CogNet, only a real English word counts: some glosses repeat the Spanish word.
	const obvious = scored.find(
		(w) => w.score >= NEAR_IDENTICAL && english.known.has(w.word) && plain(lemma).length >= 4,
	);
	if (obvious)
		return { cognate: 'COGNATE', english: obvious.word, reason: 'near-identical spelling' };
	if (scored[0] && scored[0].score >= LOOKS_ALIKE)
		return { cognate: 'UNSURE', english: scored[0].word, reason: 'spelling only, not in CogNet' };
	if (related && related.score >= PARTLY_ALIKE)
		return {
			cognate: 'UNSURE',
			english: related.word,
			reason: 'CogNet, spelling only partly alike',
		};
	if (plain(lemma).length >= 5) {
		let best = { score: 0, word: '' };
		for (const w of english.byPrefix.get(skeleton(lemma).slice(0, 2)) ?? []) {
			if (all.has(w) || Math.abs(w.length - lemma.length) > 4) continue;
			const score = ratio(plain(lemma), w);
			if (score > best.score) best = { score, word: w };
		}
		// CogNet relating the look-alike means the translations may just be missing that sense.
		if (best.score >= FALSE_FRIEND_UNSURE && cognet.has(best.word))
			return { cognate: 'UNSURE', english: best.word, reason: 'look-alike related in CogNet' };
		if (best.score >= FALSE_FRIEND)
			return { cognate: 'FALSE_FRIEND', english: best.word, reason: 'looks like another word' };
		// Partial look-alikes only for longer words sharing the start (contestar ~ contest).
		if (
			best.score >= FALSE_FRIEND_UNSURE &&
			plain(lemma).length >= 7 &&
			plain(lemma).slice(0, 4) === best.word.slice(0, 4)
		)
			return { cognate: 'UNSURE', english: best.word, reason: 'partly like another word' };
	}
	return { cognate: 'NONE', english: null, reason: 'no resemblance' };
}

/** Checks words and writes their flags: only unchecked ones, or every word with `all`.
 * Null when EFLLex or CogNet is unavailable. `preview` writes nothing. */
export async function assignCognates(
	db: PrismaClient,
	sources: { efllex: EnglishVocabularyService; cognet: CognetService },
	options: { all?: boolean; preview?: boolean } = {},
) {
	const [common, efllex, cognet] = await Promise.all([
		sources.efllex.commonWords(MIN_ENGLISH_DOCUMENTS),
		sources.efllex.commonWords(1),
		sources.cognet.lookup(),
	]);
	if (!common || !efllex || !cognet) return null;
	const known = new Set([...efllex, ...cognet.english]);
	const byPrefix = new Map<string, string[]>();
	for (const w of [...common].filter((w) => /^[a-z]{4,}$/.test(w))) {
		const k = skeleton(w).slice(0, 2);
		byPrefix.set(k, [...(byPrefix.get(k) ?? []), w]);
	}
	const entries = await db.dictionaryEntry.findMany({
		where: options.all ? {} : { cognate: null },
		select: {
			id: true,
			lemma: true,
			partOfSpeech: true,
			cognate: true,
			senses: {
				where: { state: 'ACCEPTED', deletedAt: null },
				orderBy: { displayOrder: 'asc' },
				select: {
					translations: {
						where: { deletedAt: null, language: 'en' },
						orderBy: { displayOrder: 'asc' },
						select: { text: true },
					},
				},
			},
		},
	});
	const results = entries.map((e) => ({
		id: e.id,
		lemma: e.lemma,
		partOfSpeech: e.partOfSpeech,
		before: e.cognate,
		translations: e.senses.map((s) => s.translations.map((t) => t.text)).filter((t) => t.length),
		verdict: classifyCognate(
			e.lemma,
			e.partOfSpeech,
			e.senses.map((s) => s.translations.map((t) => t.text)).filter((t) => t.length),
			cognet.cognates(e.lemma, e.partOfSpeech),
			{ known, byPrefix },
		),
	}));
	const changed = results.filter((r) => (r.verdict?.cognate ?? null) !== r.before);
	if (!options.preview)
		await db.$transaction(
			changed.map((r) =>
				db.dictionaryEntry.update({
					where: { id: r.id },
					data: { cognate: r.verdict?.cognate ?? null },
				}),
			),
		);
	const count = (value: Cognate | null) =>
		results.filter((r) => (r.verdict?.cognate ?? null) === value).length;
	return {
		checked: results.length,
		changed: changed.length,
		written: !options.preview,
		counts: {
			COGNATE: count('COGNATE'),
			FALSE_FRIEND: count('FALSE_FRIEND'),
			UNSURE: count('UNSURE'),
			NONE: count('NONE'),
			NO_TRANSLATION: count(null),
		},
		results,
	};
}
