import type { PrismaClient } from '../generated/prisma/client';
import type { WordAssociation } from '../contracts/api/word-association';
import { lexicalKey } from '../contracts/shared/lexical-key';

// Typographic apostrophes are equivalent punctuation, not a spelling guess.
export function wordLookupKey(form: string) {
	return lexicalKey(form).replace(/[‘’]/gu, "'");
}
function spellings(form: string) {
	const key = wordLookupKey(form);
	return [key, key.replace(/'/gu, '’'), key.replace(/'/gu, '‘')];
}

/** Shared by admin activity, learner dictionary reads and database-first reuse.
 * Only saved lexical colloquial-spelling links are reusable without sentence
 * context. Typos, names, rejected proposals and similarity guesses are excluded.
 */
export async function resolveWordLinks(
	db: PrismaClient,
	forms: string[],
	includeCandidates = false,
	includeUnacceptedEntries = false,
) {
	const keys = [...new Set(forms.map(wordLookupKey))];
	const result = new Map(
		keys.map((key) => [
			key,
			{
				entryIds: [] as string[],
				associations: [] as WordAssociation[],
			},
		]),
	);
	if (!keys.length) return result;
	if (keys.length > 2000) throw Error('Too many forms to resolve');
	const proposals = await db.recoveryProposal.findMany({
		where: {
			spelling: { in: keys.flatMap(spellings) },
			state: { in: includeCandidates ? ['ACCEPTED', 'CANDIDATE'] : ['ACCEPTED'] },
			lexicalKind: 'LEXICAL',
			relation: 'COLLOQUIAL_SPELLING',
		},
		orderBy: { id: 'asc' },
		take: 2001,
	});
	if (proposals.length > 2000) throw Error('Too many spelling associations to resolve');
	const lookupForms = [
		...new Set([...keys, ...proposals.map((p) => p.standardForm)].flatMap(spellings)),
	];
	const entries = await db.dictionaryEntry.findMany({
		where: {
			...(!includeUnacceptedEntries ? { state: 'ACCEPTED' as const } : {}),
			OR: [
				{ lemmaKey: { in: lookupForms } },
				{ analyses: { some: { form: { spellingKey: { in: lookupForms } } } } },
				{ formations: { some: { state: 'ACCEPTED', form: { spellingKey: { in: lookupForms } } } } },
				{
					variants: {
						some: {
							state: 'ACCEPTED',
							form: { spellingKey: { in: lookupForms } },
							OR: [{ target: { isNot: null } }, { targetFormation: { state: 'ACCEPTED' } }],
						},
					},
				},
			],
		},
		select: {
			id: true,
			state: true,
			lemmaKey: true,
			partOfSpeech: true,
			analyses: {
				where: { form: { spellingKey: { in: lookupForms } } },
				select: { form: { select: { spellingKey: true } } },
			},
			formations: {
				where: { state: 'ACCEPTED', form: { spellingKey: { in: lookupForms } } },
				select: { form: { select: { spellingKey: true } } },
			},
			variants: {
				where: {
					state: 'ACCEPTED',
					form: { spellingKey: { in: lookupForms } },
					OR: [{ target: { isNot: null } }, { targetFormation: { state: 'ACCEPTED' } }],
				},
				select: { form: { select: { spellingKey: true } } },
			},
		},
		orderBy: { id: 'asc' },
	});
	const exact = new Map<string, typeof entries>();
	for (const entry of entries) {
		const forms = [
			entry.lemmaKey,
			...entry.analyses.map((a) => a.form.spellingKey),
			...entry.formations.map((a) => a.form.spellingKey),
			...entry.variants.map((a) => a.form.spellingKey),
		];
		for (const key of new Set(forms.map(wordLookupKey))) {
			const matches = exact.get(key) ?? [];
			matches.push(entry);
			exact.set(key, matches);
		}
	}
	for (const [key, links] of result) links.entryIds = (exact.get(key) ?? []).map((e) => e.id);
	for (const proposal of proposals) {
		const links = result.get(wordLookupKey(proposal.spelling))!;
		const entryIds = (exact.get(wordLookupKey(proposal.standardForm)) ?? [])
			.filter(
				(e) =>
					e.state === 'ACCEPTED' &&
					wordLookupKey(e.lemmaKey) === wordLookupKey(proposal.lemma) &&
					e.partOfSpeech === proposal.partOfSpeech,
			)
			.map((e) => e.id);
		if (!entryIds.length) continue;
		const standardForm = wordLookupKey(proposal.standardForm);
		const state = proposal.state === 'ACCEPTED' ? 'ACCEPTED' : 'CANDIDATE';
		const previous = links.associations.find(
			(a) => a.standardForm === standardForm && a.entryIds.join() === entryIds.join(),
		);
		if (previous) {
			if (state === 'ACCEPTED') previous.state = state;
		} else links.associations.push({ standardForm, entryIds, state });
		links.entryIds = [...new Set([...links.entryIds, ...entryIds])];
	}
	return result;
}
