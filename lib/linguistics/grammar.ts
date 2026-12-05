import { lexicalKey } from '../contracts/shared/lexical-key';
import { apertiumKnownTagSchema } from '../contracts/providers/apertium/tags';
import { unimorphKnownTagSchema } from '../contracts/providers/unimorph/tags';
import { splitUnimorphPronouns } from './unimorph-tags';
import { grammarSchema, type Grammar } from '../contracts/grammar/grammar';
import { type MorphComponent } from '../contracts/morphology/morph-component';

const unknown = () => ({ state: 'UNKNOWN' as const });
const na = () => ({ state: 'NOT_APPLICABLE' as const });
const known = <T>(value: T) => ({ state: 'KNOWN' as const, value });
export { type MorphComponent } from '../contracts/morphology/morph-component';

/** Translate source tags without inferring contextual meaning or selecting alternatives. */
export function normalizeComponent(
	lemma: string,
	tags: string[],
	tool: 'APERTIUM' | 'UNIMORPH',
): MorphComponent | null {
	if (tool === 'UNIMORPH' && tags[0] === 'V' && tags.includes('PRO')) {
		const { base, pronouns } = splitUnimorphPronouns(tags);
		const verb = normalizeComponent(lemma, base, tool);
		if (!verb || verb.grammar.partOfSpeech !== 'VERB') return null;
		const objects = pronouns.map((group) => normalizeComponent('attached-pronoun', group, tool));
		if (objects.some((object) => !object || object.grammar.partOfSpeech !== 'PRONOUN')) return null;
		const attachedPronouns = objects.map((object) => {
			const g = object!.grammar;
			if (g.partOfSpeech !== 'PRONOUN') throw new Error('INVALID_PRONOUN');
			return {
				gender: g.gender,
				number: g.number,
				person: g.person,
				grammaticalCase: g.grammaticalCase,
			};
		});
		return {
			...verb,
			grammar: grammarSchema.parse({ ...verb.grammar, attachedPronouns }),
			nativeTags: tags,
			unmappedTags: [
				...new Set([...verb.unmappedTags, ...objects.flatMap((o) => o!.unmappedTags)]),
			],
			conflictingTags: [
				...new Set([...verb.conflictingTags, ...objects.flatMap((o) => o!.conflictingTags)]),
			],
		};
	}
	const knownTags = tool === 'APERTIUM' ? apertiumKnownTagSchema : unimorphKnownTagSchema;
	const t = new Set(tags.filter((tag) => knownTags.safeParse(tag).success)),
		used = new Set<string>(),
		conflicts = new Set<string>();
	const has = (tag: string) => {
		if (!t.has(tag)) return false;
		used.add(tag);
		return true;
	};
	const choose = (map: Record<string, string>) => {
		const values = [
			...new Set(
				Object.entries(map)
					.filter(([tag]) => has(tag))
					.map(([, value]) => value),
			),
		];
		if (values.length > 1)
			for (const tag of Object.keys(map))
				if (t.has(tag)) {
					used.delete(tag);
					conflicts.add(tag);
				}
		return values.length === 1 ? known(values[0]) : unknown();
	};
	const posMap: Record<string, Grammar['partOfSpeech']> =
		tool === 'APERTIUM'
			? {
					n: 'NOUN',
					np: 'NOUN',
					vblex: 'VERB',
					vbser: 'VERB',
					vbhaver: 'VERB',
					vbmod: 'VERB',
					adj: 'ADJECTIVE',
					adv: 'ADVERB',
					preadv: 'ADVERB',
					prn: 'PRONOUN',
					det: 'DETERMINER',
					predet: 'DETERMINER',
					detnt: 'DETERMINER',
					pr: 'PREPOSITION',
					cnjcoo: 'CONJUNCTION',
					cnjsub: 'CONJUNCTION',
					cnjadv: 'CONJUNCTION',
					ij: 'INTERJECTION',
					num: 'NUMERAL',
				}
			: { N: 'NOUN', V: 'VERB', ADJ: 'ADJECTIVE', PRO: 'PRONOUN' };
	const positions = Object.entries(posMap).filter(([tag]) => has(tag));
	if (tool === 'APERTIUM' && positions.length === 0 && tags[0] === 'rel') {
		positions.push(['rel', 'PRONOUN']);
	}
	if (positions.length !== 1 || !lemma.trim()) return null;
	let pos = positions[0][1];
	if (
		pos === 'DETERMINER' &&
		(t.has('def') || (t.has('ind') && ['un', 'uno'].includes(lexicalKey(lemma))))
	)
		pos = 'ARTICLE';
	// Object features have already been split from the verb bundle above.
	const nominal = () => ({
		gender: choose({
			m: 'MASCULINE',
			f: 'FEMININE',
			nt: 'NEUTER',
			detnt: 'NEUTER',
			mf: 'MASCULINE_OR_FEMININE',
			MASC: 'MASCULINE',
			FEM: 'FEMININE',
		}),
		number: choose({
			sg: 'SINGULAR',
			pl: 'PLURAL',
			sp: 'SINGULAR_OR_PLURAL',
			SG: 'SINGULAR',
			PL: 'PLURAL',
		}),
	});
	const person = () =>
		choose({ p1: 'FIRST', p2: 'SECOND', p3: 'THIRD', '1': 'FIRST', '2': 'SECOND', '3': 'THIRD' });
	const degree = () => choose({ pst: 'POSITIVE', comp: 'COMPARATIVE', sup: 'SUPERLATIVE' });
	const animacy = () => choose({ aa: 'ANIMATE', nn: 'INANIMATE', an: 'ANIMATE_OR_INANIMATE' });
	let g: Record<string, unknown> = { partOfSpeech: pos };
	switch (pos) {
		case 'NOUN':
			g = {
				...g,
				...nominal(),
				animacy: animacy(),
				isAcronym: has('acr') ? known(true) : unknown(),
				properNounType: choose({
					ant: 'PERSON_NAME',
					cog: 'SURNAME',
					top: 'PLACE_NAME',
					loc: 'PLACE_NAME',
					al: 'OTHER',
				}),
				isProperNoun: tool === 'APERTIUM' ? known(t.has('np')) : unknown(),
			};
			break;
		case 'ADJECTIVE':
			g = {
				...g,
				...nominal(),
				degree: degree(),
				adjectiveType: choose({
					ord: 'ORDINAL',
					pos: 'POSSESSIVE',
					itg: 'INTERROGATIVE',
					ind: 'INDEFINITE',
				}),
				comparisonFormation: choose({ sint: 'SYNTHETIC' }),
				participialOrigin: unknown(),
			};
			break;
		case 'VERB': {
			const nf = choose({
				inf: 'INFINITIVE',
				ger: 'GERUND',
				pp: 'PARTICIPLE',
				NFIN: 'INFINITIVE',
				'V.CVB': 'GERUND',
				'V.PTCP': 'PARTICIPLE',
			});
			let mood = choose({
				pri: 'INDICATIVE',
				pii: 'INDICATIVE',
				ifi: 'INDICATIVE',
				fti: 'INDICATIVE',
				cni: 'INDICATIVE',
				pmp: 'INDICATIVE',
				prs: 'SUBJUNCTIVE',
				pis: 'SUBJUNCTIVE',
				fts: 'SUBJUNCTIVE',
				imp: 'IMPERATIVE',
				IND: 'INDICATIVE',
				SBJV: 'SUBJUNCTIVE',
				IMP: 'IMPERATIVE',
				COND: 'INDICATIVE',
			});
			let tense = choose({
				pri: 'PRESENT',
				pii: 'IMPERFECT',
				ifi: 'PRETERITE',
				fti: 'FUTURE',
				cni: 'CONDITIONAL',
				pmp: 'PLUPERFECT',
				prs: 'PRESENT',
				pis: 'IMPERFECT',
				fts: 'FUTURE',
				PRS: 'PRESENT',
				FUT: 'FUTURE',
				COND: 'CONDITIONAL',
			});
			const variant = choose({ LGSPEC1: 'RA', LGSPEC2: 'SE' });
			const aspect = choose({
				PFV: 'PERFECTIVE',
				IPFV: 'IMPERFECTIVE',
				pii: 'IMPERFECTIVE',
				pis: 'IMPERFECTIVE',
				ifi: 'PERFECTIVE',
			});
			const nonfiniteTime =
				nf.state === 'KNOWN' ? choose({ PRS: 'PRESENT', PST: 'PAST', pp: 'PAST' }) : unknown();
			if (tool === 'UNIMORPH' && t.has('PST') && nf.state !== 'KNOWN') {
				if (aspect.state === 'KNOWN' && aspect.value === 'IMPERFECTIVE') {
					has('PST');
					tense = known('IMPERFECT');
				} else if (aspect.state === 'KNOWN' && aspect.value === 'PERFECTIVE') {
					has('PST');
					tense = known('PRETERITE');
				} else if (
					mood.state === 'KNOWN' &&
					mood.value === 'SUBJUNCTIVE' &&
					variant.state === 'KNOWN'
				) {
					has('PST');
					tense = known('IMPERFECT');
				}
			}
			if (tool === 'UNIMORPH' && ['PRS', 'PST', 'FUT'].filter((tag) => t.has(tag)).length > 1) {
				tense = unknown();
				for (const tag of ['PRS', 'PST', 'FUT'])
					if (t.has(tag)) {
						conflicts.add(tag);
						used.delete(tag);
					}
			}
			const nonfinite = nf.state === 'KNOWN';
			const verbForm = nonfinite ? nf : mood.state === 'KNOWN' ? known('FINITE') : unknown();
			g = {
				...g,
				...nominal(),
				person: nonfinite ? na() : person(),
				verbForm,
				mood: nonfinite ? na() : mood,
				tense: nonfinite || (mood.state === 'KNOWN' && mood.value === 'IMPERATIVE') ? na() : tense,
				voice: unknown(),
				regularity: unknown(),
				aspect,
				nonfiniteTime,
				subjunctiveVariant: variant,
				polarity: choose({ POS: 'AFFIRMATIVE', NEG: 'NEGATIVE' }),
				addressFormality: choose({ FORM: 'FORMAL', INFM: 'INFORMAL' }),
			};
			if (nonfinite && nf.value !== 'PARTICIPLE') {
				g.gender = na();
				g.number = na();
			} else if (!nonfinite) g.gender = na();
			break;
		}
		case 'ARTICLE':
			g = { ...g, ...nominal(), articleType: choose({ def: 'DEFINITE', ind: 'INDEFINITE' }) };
			break;
		case 'DETERMINER':
			g = {
				...g,
				...nominal(),
				predeterminer: has('predet') ? known(true) : unknown(),
				determinerType: choose({
					dem: 'DEMONSTRATIVE',
					pos: 'POSSESSIVE',
					qnt: 'INDEFINITE',
					ind: 'INDEFINITE',
					itg: 'INTERROGATIVE',
					excl: 'EXCLAMATIVE',
					rel: 'RELATIVE',
				}),
			};
			break;
		case 'PRONOUN':
			g = {
				...g,
				...nominal(),
				person: person(),
				pronounPosition: choose({ enc: 'ENCLITIC', pro: 'PROCLITIC', tn: 'TONIC' }),
				animacy: animacy(),
				reflexive: has('ref') ? known(true) : unknown(),
				pronounType: choose({
					pers: 'PERSONAL',
					PRO: 'PERSONAL',
					dem: 'DEMONSTRATIVE',
					pos: 'POSSESSIVE',
					rel: 'RELATIVE',
					itg: 'INTERROGATIVE',
					excl: 'EXCLAMATIVE',
					ind: 'INDEFINITE',
					neg: 'NEGATIVE',
				}),
				grammaticalCase: choose({
					nom: 'NOMINATIVE',
					acc: 'ACCUSATIVE',
					dat: 'DATIVE',
					prp: 'PREPOSITIONAL',
					ACC: 'ACCUSATIVE',
					DAT: 'DATIVE',
				}),
			};
			break;
		case 'ADVERB':
			g = {
				...g,
				adverbType: choose({
					itg: 'INTERROGATIVE',
					rel: 'RELATIVE',
					neg: 'NEGATION',
					excl: 'EXCLAMATIVE',
				}),
				degree: degree(),
			};
			break;
		case 'PREPOSITION':
			g = { ...g, prepositionType: unknown(), contractsWith: unknown() };
			break;
		case 'CONJUNCTION':
			g = {
				...g,
				conjunctionType: choose({
					cnjcoo: 'COORDINATING',
					cnjsub: 'SUBORDINATING',
					cnjadv: 'ADVERBIAL',
				}),
				function: unknown(),
			};
			break;
		case 'INTERJECTION':
			g = { ...g, emotion: unknown(), interjectionType: unknown() };
			break;
		case 'NUMERAL':
			g = { ...g, ...nominal(), numeralType: choose({ ord: 'ORDINAL' }) };
			break;
	}
	const parsed = grammarSchema.safeParse(g);
	if (!parsed.success) return null;
	return {
		lemma: lexicalKey(lemma),
		grammar: parsed.data,
		nativeTags: tags,
		unmappedTags: tags.filter((tag) => !used.has(tag) || conflicts.has(tag)),
		conflictingTags: [...conflicts],
	};
}
