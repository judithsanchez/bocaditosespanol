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
	const t = new Set(tags),
		used = new Set<string>();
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
					pr: 'PREPOSITION',
					cnjcoo: 'CONJUNCTION',
					cnjsub: 'CONJUNCTION',
					cnjadv: 'CONJUNCTION',
					ij: 'INTERJECTION',
					num: 'NUMERAL',
				}
			: { N: 'NOUN', V: 'VERB', ADJ: 'ADJECTIVE' };
	const positions = Object.entries(posMap).filter(([tag]) => has(tag));
	if (tool === 'APERTIUM' && positions.length === 0 && tags[0] === 'rel') {
		positions.push(['rel', 'PRONOUN']);
	}
	if (positions.length !== 1 || !lemma.trim()) return null;
	let pos = positions[0][1];
	if (pos === 'DETERMINER' && (t.has('def') || (t.has('ind') && ['un', 'uno'].includes(lemma))))
		pos = 'ARTICLE';
	// UniMorph attached pronoun features do not describe the verb's subject/number.
	if (tool === 'UNIMORPH' && t.has('PRO')) return null;
	const nominal = () => ({
		gender: choose({
			m: 'MASCULINE',
			f: 'FEMININE',
			nt: 'NEUTER',
			MASC: 'MASCULINE',
			FEM: 'FEMININE',
		}),
		number: choose({ sg: 'SINGULAR', pl: 'PLURAL', SG: 'SINGULAR', PL: 'PLURAL' }),
	});
	const person = () =>
		choose({ p1: 'FIRST', p2: 'SECOND', p3: 'THIRD', '1': 'FIRST', '2': 'SECOND', '3': 'THIRD' });
	let g: Record<string, unknown> = { partOfSpeech: pos };
	switch (pos) {
		case 'NOUN':
			g = {
				...g,
				...nominal(),
				isProperNoun: tool === 'APERTIUM' ? known(t.has('np')) : unknown(),
			};
			break;
		case 'ADJECTIVE':
			g = { ...g, ...nominal(), participialOrigin: unknown() };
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
				prs: 'PRESENT',
				pis: 'IMPERFECT',
				fts: 'FUTURE',
				PRS: 'PRESENT',
				FUT: 'FUTURE',
				COND: 'CONDITIONAL',
			});
			if (tool === 'UNIMORPH' && has('PST')) {
				if (has('IPFV')) tense = known('IMPERFECT');
				else if (has('PFV')) tense = known('PRETERITE');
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
				pronounType: choose({
					pers: 'PERSONAL',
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
				}),
			};
			break;
		case 'ADVERB':
			g = {
				...g,
				adverbType: choose({ itg: 'INTERROGATIVE' }),
				usesMente: known(lemma.endsWith('mente')),
			};
			break;
		case 'PREPOSITION':
			g = { ...g, prepositionType: unknown(), contractsWith: unknown() };
			break;
		case 'CONJUNCTION':
			g = {
				...g,
				conjunctionType: choose({ cnjcoo: 'COORDINATING', cnjsub: 'SUBORDINATING' }),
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
		lemma: lemma.normalize('NFC'),
		grammar: parsed.data,
		nativeTags: tags,
		unmappedTags: tags.filter((tag) => !used.has(tag)),
	};
}
