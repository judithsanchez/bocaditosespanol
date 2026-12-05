import { adjectiveGrammarSchema } from './adjective';
import { adverbGrammarSchema } from './adverb';
import { articleGrammarSchema } from './article';
import { conjunctionGrammarSchema } from './conjunction';
import { determinerGrammarSchema } from './determiner';
import { interjectionGrammarSchema } from './interjection';
import { nounGrammarSchema } from './noun';
import { numeralGrammarSchema } from './numeral';
import { prepositionGrammarSchema } from './preposition';
import { pronounGrammarSchema } from './pronoun';
import { verbGrammarSchema } from './verb';
import { z } from 'zod';
// One coherent analysis, not a cross-product of independent tense/person arrays.
// Stored as validated JSON. POS-specific keys cannot be silently accepted on other POS.
export const grammarSchema = z
	.discriminatedUnion('partOfSpeech', [
		nounGrammarSchema,
		verbGrammarSchema,
		adjectiveGrammarSchema,
		adverbGrammarSchema,
		pronounGrammarSchema,
		determinerGrammarSchema,
		articleGrammarSchema,
		prepositionGrammarSchema,
		conjunctionGrammarSchema,
		interjectionGrammarSchema,
		numeralGrammarSchema,
	])
	.superRefine((g, ctx) => {
		if (g.partOfSpeech !== 'VERB') return;
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		if (g.verbForm.state === 'NOT_APPLICABLE')
			invalid('A verb requires a known or unknown verb form');
		if (
			g.subjunctiveVariant.state === 'KNOWN' &&
			!(
				g.verbForm.state === 'KNOWN' &&
				g.verbForm.value === 'FINITE' &&
				g.mood.state === 'KNOWN' &&
				g.mood.value === 'SUBJUNCTIVE' &&
				g.tense.state === 'KNOWN' &&
				g.tense.value === 'IMPERFECT'
			)
		)
			invalid('Subjunctive variant requires an imperfect subjunctive analysis');
		if (
			g.nonfiniteTime.state === 'KNOWN' &&
			!(g.verbForm.state === 'KNOWN' && g.verbForm.value !== 'FINITE')
		)
			invalid('Nonfinite time requires a nonfinite form');
		if (g.verbForm.state !== 'KNOWN') return;
		if (g.verbForm.value !== 'FINITE') {
			if ([g.mood, g.tense, g.person].some((f) => f.state !== 'NOT_APPLICABLE')) {
				invalid('Nonfinite forms have no finite mood, tense or person');
			}
		} else {
			if (g.mood.state === 'NOT_APPLICABLE') invalid('Finite mood cannot be not applicable');
			if (g.mood.state === 'KNOWN' && g.mood.value === 'IMPERATIVE') {
				if (g.tense.state !== 'NOT_APPLICABLE') invalid('Imperative tense is not applicable');
			} else if (g.tense.state === 'NOT_APPLICABLE')
				invalid('Finite nonimperative tense cannot be not applicable');
			if (
				g.mood.state === 'KNOWN' &&
				g.mood.value === 'SUBJUNCTIVE' &&
				g.tense.state === 'KNOWN' &&
				['PRETERITE', 'PAST_ANTERIOR', 'CONDITIONAL', 'CONDITIONAL_PERFECT'].includes(g.tense.value)
			) {
				invalid('Invalid subjunctive tense combination');
			}
		}
	});
export type Grammar = z.infer<typeof grammarSchema>;
